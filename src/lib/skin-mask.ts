/**
 * 肌マスク生成 — 実機プリクラと同じアプローチ
 * MediaPipe Face Landmarkerの468点ランドマークを使い、
 * 顔輪郭から目・眉・唇を引いた「肌だけ」のマスクを作る
 */

type Point = { x: number; y: number };

// Face oval (顔の外周輪郭) — MediaPipe canonical_face_model
const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379,
  378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127,
  162, 21, 54, 103, 67, 109,
];

// 左目（穴を開ける範囲）
const LEFT_EYE_OUTLINE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
// 右目
const RIGHT_EYE_OUTLINE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
// 左眉
const LEFT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
// 右眉
const RIGHT_BROW = [336, 296, 334, 293, 300, 276, 283, 282, 295, 285];
// 唇（上唇外周→下唇外周）
const LIPS = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17,
  84, 181, 91, 146,
];

/**
 * 肌マスクCanvasを生成する
 * 戻り値: 白=肌, 黒=非肌のマスクCanvas
 */
export function buildSkinMask(
  landmarks: Array<{ x: number; y: number }>,
  size: number,
): HTMLCanvasElement {
  const lm = (i: number): Point => ({
    x: landmarks[i].x * size,
    y: landmarks[i].y * size,
  });

  const mask = document.createElement("canvas");
  mask.width = size;
  mask.height = size;
  const ctx = mask.getContext("2d")!;

  // 1. 黒で初期化
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);

  // 2. 顔輪郭を白で塗る
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  const ovalPts = FACE_OVAL.map(lm);
  ctx.moveTo(ovalPts[0].x, ovalPts[0].y);
  for (let i = 1; i < ovalPts.length; i++) {
    ctx.lineTo(ovalPts[i].x, ovalPts[i].y);
  }
  ctx.closePath();
  ctx.fill();

  // 3. 目・眉・唇を黒で穴開け
  ctx.fillStyle = "#000000";

  const drawHole = (indices: number[], padding: number = 0) => {
    const pts = indices.map(lm);
    if (padding === 0) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // 中心からpadding分外側に拡張
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      ctx.beginPath();
      pts.forEach((p, i) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const len = Math.sqrt(dx * dx + dy * dy);
        const ex = p.x + (dx / len) * padding;
        const ey = p.y + (dy / len) * padding;
        if (i === 0) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      });
      ctx.closePath();
      ctx.fill();
    }
  };

  const eyePad = size * 0.012;
  const browPad = size * 0.015;
  const lipPad = size * 0.008;

  drawHole(LEFT_EYE_OUTLINE, eyePad);
  drawHole(RIGHT_EYE_OUTLINE, eyePad);
  drawHole(LEFT_BROW, browPad);
  drawHole(RIGHT_BROW, browPad);
  drawHole(LIPS, lipPad);

  // 4. マスクの境界を少しぼかして自然に
  // (Canvas filterはモバイルで対応バラつきがあるので、軽い縮小拡大で代用)
  const blurred = document.createElement("canvas");
  blurred.width = size;
  blurred.height = size;
  const bCtx = blurred.getContext("2d")!;
  const small = Math.floor(size / 4);
  const tmp = document.createElement("canvas");
  tmp.width = small;
  tmp.height = small;
  tmp.getContext("2d")!.drawImage(mask, 0, 0, small, small);
  bCtx.drawImage(tmp, 0, 0, size, size);

  return blurred;
}

/**
 * RGB → HSL 変換
 */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [r * 255, g * 255, b * 255];
}

/**
 * 肌マスクのみに美白を適用（HSL色空間で輝度アップ + 彩度ダウン）
 */
export function applySkinBihaku(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  maskCanvas: HTMLCanvasElement,
  intensity: number, // 0-1
) {
  if (intensity <= 0) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const maskCtx = maskCanvas.getContext("2d")!;
  const maskData = maskCtx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const mask = maskData.data;

  for (let i = 0; i < data.length; i += 4) {
    const skinAmount = mask[i] / 255; // 0-1
    if (skinAmount < 0.05) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const [h, s, l] = rgbToHsl(r, g, b);

    // 輝度アップ
    const newL = Math.min(1, l + intensity * 0.18 * skinAmount);
    // 彩度わずかにダウン（透明感）
    const newS = Math.max(0, s - intensity * 0.08 * skinAmount);

    const [nr, ng, nb] = hslToRgb(h, newS, newL);

    // マスクで補間
    data[i] = r + (nr - r) * skinAmount;
    data[i + 1] = g + (ng - g) * skinAmount;
    data[i + 2] = b + (nb - b) * skinAmount;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * 肌マスクのみにスムーズ（バイラテラル風）を適用
 */
export function applySkinSmooth(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  maskCanvas: HTMLCanvasElement,
  intensity: number,
) {
  if (intensity <= 0) return;

  // 元画像をコピー
  const original = document.createElement("canvas");
  original.width = width;
  original.height = height;
  original.getContext("2d")!.drawImage(ctx.canvas, 0, 0);

  // ブラー版を作る（縮小→拡大で簡易ガウシアン）
  const blurredCanvas = document.createElement("canvas");
  blurredCanvas.width = width;
  blurredCanvas.height = height;
  const bCtx = blurredCanvas.getContext("2d")!;
  const blurSize = Math.max(64, Math.floor(width * (1 - intensity * 0.4)));
  const tmp = document.createElement("canvas");
  tmp.width = blurSize;
  tmp.height = blurSize;
  tmp.getContext("2d")!.drawImage(original, 0, 0, blurSize, blurSize);
  bCtx.drawImage(tmp, 0, 0, width, height);

  // マスクを使って肌部分だけブレンド
  const result = ctx.getImageData(0, 0, width, height);
  const blurred = bCtx.getImageData(0, 0, width, height);
  const maskData = maskCanvas.getContext("2d")!.getImageData(0, 0, width, height);

  for (let i = 0; i < result.data.length; i += 4) {
    const skinAmount = (maskData.data[i] / 255) * intensity * 0.6;
    if (skinAmount < 0.05) continue;

    result.data[i] = result.data[i] * (1 - skinAmount) + blurred.data[i] * skinAmount;
    result.data[i + 1] = result.data[i + 1] * (1 - skinAmount) + blurred.data[i + 1] * skinAmount;
    result.data[i + 2] = result.data[i + 2] * (1 - skinAmount) + blurred.data[i + 2] * skinAmount;
  }

  ctx.putImageData(result, 0, 0);
}
