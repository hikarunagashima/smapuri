/**
 * LUT (Look-Up Table) ベースのプリセットフィルター
 *
 * 1次元LUT (256段階のRGB変換テーブル) を使う。
 * Lightroom/VSCO/SNOW のプリセットの本質はこれ。
 * 全画素に対して: out_R = lutR[in_R], out_G = lutG[in_G], out_B = lutB[in_B]
 *
 * 利点:
 * - 適用が爆速（テーブル参照だけ）
 * - 表現力が高い（色相/彩度/明度すべてを一度に変換）
 * - GPU不要、Canvas2Dで完結
 */

export type LUT = {
  r: Uint8Array; // 256要素
  g: Uint8Array;
  b: Uint8Array;
};

export type LUTPresetId = "none" | "purikura" | "film" | "korean" | "y2k" | "natural";

export type LUTPreset = {
  id: LUTPresetId;
  name: string;
  icon: string;
  description: string;
};

export const LUT_PRESETS: LUTPreset[] = [
  { id: "none", name: "オリジナル", icon: "📷", description: "加工なし" },
  { id: "natural", name: "ナチュラル", icon: "🌿", description: "ふんわり自然" },
  { id: "purikura", name: "プリクラ", icon: "💖", description: "白くてかわいい" },
  { id: "film", name: "フィルム", icon: "📸", description: "レトロな雰囲気" },
  { id: "korean", name: "韓国風", icon: "🌷", description: "透明感とクール" },
  { id: "y2k", name: "Y2K", icon: "⚡", description: "ギャルっぽく強め" },
];

/**
 * 補間関数（イージング）
 */
function smoothstep(x: number): number {
  return x * x * (3 - 2 * x);
}

/**
 * カーブ調整: シャドウ・ミッドトーン・ハイライトを個別に持ち上げる
 */
function curveAdjust(
  v: number,
  shadowLift: number,    // 暗部の持ち上げ量（0-1）
  midtone: number,       // ガンマ補正（0.5-2.0、1.0が無調整）
  highlightCompress: number, // ハイライトの圧縮（0-1）
): number {
  let n = v / 255;

  // シャドウリフト
  if (n < 0.5) {
    n = n + (0.5 - n) * shadowLift;
  }

  // ガンマ
  n = Math.pow(n, 1 / midtone);

  // ハイライト圧縮
  if (n > 0.7) {
    const over = n - 0.7;
    n = 0.7 + over * (1 - highlightCompress);
  }

  return Math.max(0, Math.min(255, Math.round(n * 255)));
}

/**
 * RGBチャンネルのオフセットと係数
 */
function tint(
  v: number,
  offset: number,    // -50 to +50
  scale: number,     // 0.5 to 1.5
): number {
  return Math.max(0, Math.min(255, Math.round(v * scale + offset)));
}

/**
 * プリセットIDからLUTを生成
 */
export function buildLUT(preset: LUTPresetId): LUT | null {
  if (preset === "none") return null;

  const r = new Uint8Array(256);
  const g = new Uint8Array(256);
  const b = new Uint8Array(256);

  switch (preset) {
    case "natural": {
      // 軽いふんわり加工: シャドウ少し持ち上げ、彩度わずかにダウン、暖色寄り
      for (let i = 0; i < 256; i++) {
        r[i] = curveAdjust(tint(i, 4, 1.02), 0.15, 1.05, 0.1);
        g[i] = curveAdjust(tint(i, 2, 1.01), 0.15, 1.05, 0.1);
        b[i] = curveAdjust(tint(i, 0, 0.99), 0.12, 1.03, 0.1);
      }
      break;
    }

    case "purikura": {
      // プリクラ: 強い白飛び、ピンク寄り、コントラスト低
      for (let i = 0; i < 256; i++) {
        r[i] = curveAdjust(tint(i, 12, 1.08), 0.35, 1.15, 0.25);
        g[i] = curveAdjust(tint(i, 8, 1.06), 0.32, 1.13, 0.25);
        b[i] = curveAdjust(tint(i, 6, 1.04), 0.30, 1.10, 0.25);
      }
      break;
    }

    case "film": {
      // フィルム: 緑被り、シャドウ持ち上げ、コントラスト中
      for (let i = 0; i < 256; i++) {
        r[i] = curveAdjust(tint(i, -3, 1.05), 0.20, 0.95, 0.15);
        g[i] = curveAdjust(tint(i, 5, 1.02), 0.20, 1.00, 0.15);
        b[i] = curveAdjust(tint(i, -8, 0.95), 0.15, 0.92, 0.20);
      }
      break;
    }

    case "korean": {
      // 韓国風: クリーン白、青寄り、彩度低
      for (let i = 0; i < 256; i++) {
        r[i] = curveAdjust(tint(i, 3, 1.05), 0.25, 1.08, 0.2);
        g[i] = curveAdjust(tint(i, 5, 1.06), 0.25, 1.10, 0.18);
        b[i] = curveAdjust(tint(i, 8, 1.07), 0.20, 1.10, 0.15);
      }
      break;
    }

    case "y2k": {
      // Y2K: 強いコントラスト、彩度高、ピンク強め
      for (let i = 0; i < 256; i++) {
        r[i] = curveAdjust(tint(i, 18, 1.12), 0.20, 1.15, 0.15);
        g[i] = curveAdjust(tint(i, 0, 0.95), 0.15, 0.98, 0.15);
        b[i] = curveAdjust(tint(i, 12, 1.08), 0.18, 1.10, 0.15);
      }
      break;
    }
  }

  return { r, g, b };
}

/**
 * LUTを画像に適用
 * intensity: 0-1（0=なし、1=フル適用）
 */
export function applyLUT(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lut: LUT | null,
  intensity: number = 1.0,
) {
  if (!lut || intensity <= 0) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const origR = data[i];
    const origG = data[i + 1];
    const origB = data[i + 2];

    const newR = lut.r[origR];
    const newG = lut.g[origG];
    const newB = lut.b[origB];

    data[i] = origR + (newR - origR) * intensity;
    data[i + 1] = origG + (newG - origG) * intensity;
    data[i + 2] = origB + (newB - origB) * intensity;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * LUTのキャッシュ（毎回生成しない）
 */
const lutCache = new Map<LUTPresetId, LUT | null>();

export function getLUT(preset: LUTPresetId): LUT | null {
  if (!lutCache.has(preset)) {
    lutCache.set(preset, buildLUT(preset));
  }
  return lutCache.get(preset)!;
}
