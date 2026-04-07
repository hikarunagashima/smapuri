/**
 * 画像調整パラメータとリアルタイム適用ロジック
 * リサーチに基づくMVP5項目 + 重要項目
 */
import { applyHighPassSmooth } from "./highpass-smooth";

export type AdjustmentValues = {
  bihaku: number;      // 美白 0-100 (default 40)
  dekame: number;      // デカ目 0-100 (default 35)
  kogao: number;       // 小顔 0-100 (default 30)
  smooth: number;      // 肌スムーズ 0-100 (default 50)
  blur: number;        // ぼかし 0-100 (default 25)
  flat: number;        // コントラスト低下 0-100 (default 60)
  shadow: number;      // シャドウ持ち上げ 0-100 (default 55)
  pinkTone: number;    // ピンクトーン 0-100 (default 30)
};

export type PresetId = "natural" | "purikura" | "korean" | "y2k";

export const DEFAULT_VALUES: AdjustmentValues = {
  bihaku: 0,    // 既にfilterで処理済みなので0スタート
  dekame: 0,
  kogao: 0,
  smooth: 0,
  blur: 0,
  flat: 0,
  shadow: 0,
  pinkTone: 0,
};

export const PRESETS: { id: PresetId; name: string; icon: string; values: AdjustmentValues }[] = [
  {
    id: "natural",
    name: "ナチュラル",
    icon: "🌿",
    values: { bihaku: 15, dekame: 15, kogao: 10, smooth: 20, blur: 5, flat: 20, shadow: 20, pinkTone: 10 },
  },
  {
    id: "purikura",
    name: "プリクラ盛り",
    icon: "💖",
    values: { bihaku: 35, dekame: 35, kogao: 25, smooth: 40, blur: 15, flat: 35, shadow: 35, pinkTone: 25 },
  },
  {
    id: "korean",
    name: "韓国風",
    icon: "🇰🇷",
    values: { bihaku: 20, dekame: 20, kogao: 30, smooth: 30, blur: 10, flat: 25, shadow: 25, pinkTone: 5 },
  },
  {
    id: "y2k",
    name: "Y2Kギャル",
    icon: "⚡",
    values: { bihaku: 50, dekame: 50, kogao: 40, smooth: 55, blur: 25, flat: 50, shadow: 50, pinkTone: 35 },
  },
];

export const ADJUSTMENT_ITEMS: { key: keyof AdjustmentValues; name: string; icon: string }[] = [
  { key: "bihaku", name: "美白", icon: "✨" },
  { key: "dekame", name: "デカ目", icon: "👀" },
  { key: "kogao", name: "小顔", icon: "🤍" },
  { key: "smooth", name: "なめらか", icon: "🧴" },
  { key: "blur", name: "ぼかし", icon: "🫧" },
  { key: "flat", name: "ふんわり", icon: "☁️" },
  { key: "shadow", name: "影けし", icon: "💡" },
  { key: "pinkTone", name: "ピンク", icon: "🩷" },
];

/**
 * CSSフィルター文字列を生成（リアルタイムプレビュー用、GPU高速）
 */
export function toCssFilter(values: AdjustmentValues): string {
  const brightness = 1 + (values.bihaku / 100) * 0.3 + (values.shadow / 100) * 0.15;
  const contrast = 1 - (values.flat / 100) * 0.35;
  const saturate = 1 + (values.bihaku / 100) * 0.15 + (values.pinkTone / 100) * 0.1;
  const blur = (values.blur / 100) * 3 + (values.smooth / 100) * 1.5;
  const hueRotate = (values.pinkTone / 100) * -8;

  return [
    `brightness(${brightness.toFixed(2)})`,
    `contrast(${contrast.toFixed(2)})`,
    `saturate(${saturate.toFixed(2)})`,
    blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "",
    Math.abs(hueRotate) > 0.5 ? `hue-rotate(${hueRotate.toFixed(1)}deg)` : "",
  ].filter(Boolean).join(" ");
}

/**
 * 調整値を画像に適用（フィルターのみ。デカ目・小顔はface-transformで処理済み）
 * skinMask: 肌マスクCanvas（あれば美白・スムーズを肌だけに適用）
 */
export function applyAdjustments(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  values: AdjustmentValues,
  skinMask?: HTMLCanvasElement | null,
) {
  const bihaku = values.bihaku / 100;
  const smooth = values.smooth / 100;
  const flat = values.flat / 100;
  const shadow = values.shadow / 100;
  const pinkTone = values.pinkTone / 100;

  // 肌マスクのImageDataを取得（あれば）
  let maskData: Uint8ClampedArray | null = null;
  if (skinMask) {
    const mCtx = skinMask.getContext("2d")!;
    maskData = mCtx.getImageData(0, 0, width, height).data;
  }

  // === 美白（肌限定 / HSL色空間で輝度+彩度ダウン） ===
  if (bihaku > 0) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      // マスクがあれば肌部分のみ
      const skinAmount = maskData ? maskData[i] / 255 : 1;
      if (skinAmount < 0.05) continue;

      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // RGB→HSL
      const rn = r / 255, gn = g / 255, bn = b / 255;
      const max = Math.max(rn, gn, bn);
      const min = Math.min(rn, gn, bn);
      let h = 0, s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
          case gn: h = (bn - rn) / d + 2; break;
          case bn: h = (rn - gn) / d + 4; break;
        }
        h /= 6;
      }

      // 輝度アップ + 彩度ダウン（控えめに）
      const newL = Math.min(1, l + bihaku * 0.1 * skinAmount);
      const newS = Math.max(0, s - bihaku * 0.04 * skinAmount);

      // HSL→RGB
      let nr, ng, nb;
      if (newS === 0) {
        nr = ng = nb = newL;
      } else {
        const hue2rgb = (p: number, q: number, t: number) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1 / 6) return p + (q - p) * 6 * t;
          if (t < 1 / 2) return q;
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
          return p;
        };
        const q = newL < 0.5 ? newL * (1 + newS) : newL + newS - newL * newS;
        const p = 2 * newL - q;
        nr = hue2rgb(p, q, h + 1 / 3);
        ng = hue2rgb(p, q, h);
        nb = hue2rgb(p, q, h - 1 / 3);
      }

      data[i] = r + (nr * 255 - r) * skinAmount;
      data[i + 1] = g + (ng * 255 - g) * skinAmount;
      data[i + 2] = b + (nb * 255 - b) * skinAmount;
    }

    ctx.putImageData(imageData, 0, 0);
  }

  // === グローバル: コントラスト・ピンク・シャドウ ===
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // シャドウ持ち上げ（全体）
    if (r < 128) r = r + (128 - r) * shadow * 0.5;
    if (g < 128) g = g + (128 - g) * shadow * 0.5;
    if (b < 128) b = b + (128 - b) * shadow * 0.5;

    // コントラスト低下（全体）
    const contrastFactor = 1 - flat * 0.4;
    r = (r - 128) * contrastFactor + 128;
    g = (g - 128) * contrastFactor + 128;
    b = (b - 128) * contrastFactor + 128;

    // ピンクトーン
    r = r + pinkTone * 12;
    g = g - pinkTone * 3;
    b = b + pinkTone * 5;

    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }

  ctx.putImageData(imageData, 0, 0);

  // ぼかし（全体ブラー）
  const blurAmount = values.blur / 100;
  if (blurAmount > 0.05) {
    const blurCanvas2 = document.createElement("canvas");
    blurCanvas2.width = width;
    blurCanvas2.height = height;
    const b2Ctx = blurCanvas2.getContext("2d")!;
    b2Ctx.drawImage(ctx.canvas, 0, 0);

    const blurSmall = Math.max(64, Math.floor(width * (1 - blurAmount * 0.4)));
    const tmpB = document.createElement("canvas");
    tmpB.width = blurSmall;
    tmpB.height = blurSmall;
    tmpB.getContext("2d")!.drawImage(blurCanvas2, 0, 0, blurSmall, blurSmall);

    const blurredB = document.createElement("canvas");
    blurredB.width = width;
    blurredB.height = height;
    blurredB.getContext("2d")!.drawImage(tmpB, 0, 0, width, height);

    ctx.globalAlpha = blurAmount * 0.5;
    ctx.drawImage(blurredB, 0, 0);
    ctx.globalAlpha = 1.0;
  }

  // 肌スムーズ — 高周波分離法（フリュー方式）
  if (smooth > 0.1) {
    applyHighPassSmooth(ctx, width, height, skinMask || null, smooth);
  }
}
