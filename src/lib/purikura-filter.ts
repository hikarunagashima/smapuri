/**
 * プリクラ風フィルター — 7レイヤー対応版
 * リサーチに基づくパラメータ:
 * - コントラスト-100、白レベル+100、シャドウ+75
 * - 肌完全平滑化（毛穴・テクスチャ除去）
 * - ピンク寄りの暖かい白さ
 * - 影の除去（フラットライティング模倣）
 * - 光沢感（シール紙的ツヤ）
 */

function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * ピクセル単位の画像処理
 */
function processPixels(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fn: (r: number, g: number, b: number) => [number, number, number]
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = fn(data[i], data[i + 1], data[i + 2]);
    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * ボックスブラー（美肌用）
 */
function boxBlur(ctx: CanvasRenderingContext2D, w: number, h: number, radius: number) {
  const imageData = ctx.getImageData(0, 0, w, h);
  const src = imageData.data;
  const dst = new Uint8ClampedArray(src.length);
  const r = Math.max(1, Math.round(radius));

  // 水平パス
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let rr = 0, gg = 0, bb = 0, count = 0;
      for (let dx = -r; dx <= r; dx++) {
        const nx = Math.min(w - 1, Math.max(0, x + dx));
        const idx = (y * w + nx) * 4;
        rr += src[idx]; gg += src[idx + 1]; bb += src[idx + 2];
        count++;
      }
      const idx = (y * w + x) * 4;
      dst[idx] = rr / count;
      dst[idx + 1] = gg / count;
      dst[idx + 2] = bb / count;
      dst[idx + 3] = src[idx + 3];
    }
  }

  // 垂直パス
  const src2 = new Uint8ClampedArray(dst);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let rr = 0, gg = 0, bb = 0, count = 0;
      for (let dy = -r; dy <= r; dy++) {
        const ny = Math.min(h - 1, Math.max(0, y + dy));
        const idx = (ny * w + x) * 4;
        rr += src2[idx]; gg += src2[idx + 1]; bb += src2[idx + 2];
        count++;
      }
      const idx = (y * w + x) * 4;
      dst[idx] = rr / count;
      dst[idx + 1] = gg / count;
      dst[idx + 2] = bb / count;
    }
  }

  ctx.putImageData(new ImageData(dst, w, h), 0, 0);
}

/**
 * プリクラ風フィルター — 本物に近いパラメータ
 */
export async function applyPurikuraFilter(imageDataUrl: string): Promise<string> {
  const img = await loadImageFromDataUrl(imageDataUrl);

  const processSize = 1024;
  const proc = document.createElement("canvas");
  proc.width = processSize;
  proc.height = processSize;
  const ctx = proc.getContext("2d")!;
  ctx.drawImage(img, 0, 0, processSize, processSize);

  // === Layer 1: 軽いシャドウ持ち上げ（暗い部分だけ） ===
  processPixels(ctx, processSize, processSize, (r, g, b) => {
    const liftShadow = (v: number) => {
      if (v < 100) {
        return v + (100 - v) * 0.25; // 暗い部分を25%だけ持ち上げ
      }
      return v;
    };
    return [liftShadow(r), liftShadow(g), liftShadow(b)];
  });

  // === Layer 2: 軽い肌スムーズ（1回だけ、弱め） ===
  const blur1 = document.createElement("canvas");
  blur1.width = processSize;
  blur1.height = processSize;
  const b1Ctx = blur1.getContext("2d")!;
  b1Ctx.drawImage(proc, 0, 0);
  boxBlur(b1Ctx, processSize, processSize, 2);

  ctx.globalAlpha = 0.2;
  ctx.drawImage(blur1, 0, 0);
  ctx.globalAlpha = 1.0;

  // === Layer 5: 軽い色調補正 ===
  processPixels(ctx, processSize, processSize, (r, g, b) => {
    // 1. 明るさを少しだけアップ
    r = r * 1.05 + 5;
    g = g * 1.04 + 4;
    b = b * 1.03 + 3;

    // 2. コントラストをわずかに下げる
    const contrastFactor = 0.92;
    r = (r - 128) * contrastFactor + 128;
    g = (g - 128) * contrastFactor + 128;
    b = (b - 128) * contrastFactor + 128;

    // 3. わずかにピンク寄り
    r = r + 3;
    b = b + 1;

    return [r, g, b];
  });

  // === 軽いビネット（周辺を少し暗く） ===
  const cx = processSize / 2;
  const cy = processSize / 2;
  const r = processSize * 0.75;
  const grad = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.08)");
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, processSize, processSize);
  ctx.globalCompositeOperation = "source-over";

  // 出力（2048x2048）
  const output = document.createElement("canvas");
  output.width = 2048;
  output.height = 2048;
  const oCtx = output.getContext("2d")!;
  oCtx.drawImage(proc, 0, 0, 2048, 2048);

  return output.toDataURL("image/png");
}
