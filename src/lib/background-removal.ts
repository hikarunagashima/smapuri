/**
 * 背景除去 — Transformers.js + briaai/RMBG-1.4
 *
 * 戦略:
 * - 第一選択: Transformers.js + RMBG-1.4 (Hugging Face公式)
 *   - 高品質、商用可、無料、ブラウザWASM
 *   - 初回モデルダウンロード ~44MB（その後IndexedDBにキャッシュ）
 * - フォールバック: MediaPipe Image Segmenter
 */

export type BackgroundType = "white" | "pink" | "gradient-pink" | "gradient-blue" | "light-purple";

export const BACKGROUNDS: { id: BackgroundType; name: string; icon: string }[] = [
  { id: "white", name: "ホワイト", icon: "⬜" },
  { id: "pink", name: "ピンク", icon: "🩷" },
  { id: "gradient-pink", name: "ピンクグラデ", icon: "🌸" },
  { id: "gradient-blue", name: "ブルーグラデ", icon: "🩵" },
  { id: "light-purple", name: "ラベンダー", icon: "💜" },
];

function drawBackground(ctx: CanvasRenderingContext2D, type: BackgroundType, w: number, h: number) {
  switch (type) {
    case "white":
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
      break;
    case "pink":
      ctx.fillStyle = "#FFE4E9";
      ctx.fillRect(0, 0, w, h);
      break;
    case "gradient-pink": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#FFD1DC");
      g.addColorStop(1, "#FFF0F5");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "gradient-blue": {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#E0F0FF");
      g.addColorStop(1, "#F0E6FF");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "light-purple": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#F3E5F5");
      g.addColorStop(1, "#EDE7F6");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// セグメンターのキャッシュ（モデル読み込みは1回だけ）
type SegmenterPipeline = (input: string | Blob | HTMLImageElement) => Promise<{
  mask?: { data: Uint8Array; width: number; height: number };
}[]>;
let segmenterCache: SegmenterPipeline | null = null;

/**
 * Transformers.js + RMBG-1.4 で背景除去
 * 髪の毛の細部まで切り抜ける高品質モデル
 */
async function removeBackgroundRMBG(imageDataUrl: string, size: number): Promise<HTMLCanvasElement | null> {
  try {
    if (!segmenterCache) {
      console.log("Loading RMBG-1.4 model... (first time only, ~44MB)");
      const { pipeline, env } = await import("@huggingface/transformers");

      // ローカルキャッシュを有効化
      env.allowLocalModels = false;
      env.useBrowserCache = true;

      segmenterCache = (await pipeline("image-segmentation", "briaai/RMBG-1.4", {
        // WebGPUがあれば使う、なければCPU
        device: typeof navigator !== "undefined" && "gpu" in navigator ? "webgpu" : "wasm",
      })) as unknown as SegmenterPipeline;

      console.log("RMBG-1.4 model loaded");
    }

    // 画像をsegmenterに渡す
    const result = await segmenterCache(imageDataUrl);

    if (!result || result.length === 0 || !result[0].mask) {
      return null;
    }

    const maskInfo = result[0].mask;
    const maskWidth = maskInfo.width;
    const maskHeight = maskInfo.height;
    const maskData = maskInfo.data;

    // 元画像をロード
    const img = await loadImage(imageDataUrl);

    // 出力Canvas
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;

    // 元画像を描画（後でアルファを付与）
    ctx.drawImage(img, 0, 0, size, size);
    const imageData = ctx.getImageData(0, 0, size, size);

    // マスクを画像サイズにスケール
    const scaleX = maskWidth / size;
    const scaleY = maskHeight / size;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const maskX = Math.floor(x * scaleX);
        const maskY = Math.floor(y * scaleY);
        const maskIdx = maskY * maskWidth + maskX;
        const alpha = maskData[maskIdx];
        const pixelIdx = (y * size + x) * 4;
        imageData.data[pixelIdx + 3] = alpha;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  } catch (err) {
    console.error("RMBG-1.4 background removal failed:", err);
    return null;
  }
}

/**
 * MediaPipe Image Segmenter（フォールバック）
 */
async function segmentPersonMediaPipe(imageDataUrl: string, size: number): Promise<Float32Array | null> {
  try {
    const { ImageSegmenter, FilesetResolver } = await import("@mediapipe/tasks-vision");

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const segmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite",
        delegate: "GPU",
      },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });

    const img = await loadImage(imageDataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, size, size);

    const result = segmenter.segment(canvas);

    let mask: Float32Array | null = null;
    if (result.confidenceMasks && result.confidenceMasks.length > 0) {
      const maskData = result.confidenceMasks[0].getAsFloat32Array();
      mask = new Float32Array(maskData);
    }

    segmenter.close();
    return mask;
  } catch (err) {
    console.error("MediaPipe segmentation failed:", err);
    return null;
  }
}

/**
 * メイン: 背景を除去して指定背景に差し替え
 */
export async function removeBackground(
  imageDataUrl: string,
  backgroundType: BackgroundType = "white"
): Promise<string> {
  const size = 2048;

  // === 第一選択: Transformers.js + RMBG-1.4 ===
  const personCanvas = await removeBackgroundRMBG(imageDataUrl, size);

  if (personCanvas) {
    // 高品質切り抜き成功 → 背景に合成
    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = size;
    finalCanvas.height = size;
    const ctx = finalCanvas.getContext("2d")!;

    drawBackground(ctx, backgroundType, size, size);
    ctx.drawImage(personCanvas, 0, 0);

    return finalCanvas.toDataURL("image/png");
  }

  // === フォールバック: MediaPipe ===
  console.warn("Falling back to MediaPipe segmentation");
  const mask = await segmentPersonMediaPipe(imageDataUrl, size);

  if (!mask) {
    return simpleBackgroundReplace(imageDataUrl, backgroundType);
  }

  const img = await loadImage(imageDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  drawBackground(ctx, backgroundType, size, size);

  const personC = document.createElement("canvas");
  personC.width = size;
  personC.height = size;
  const pCtx = personC.getContext("2d")!;
  pCtx.drawImage(img, 0, 0, size, size);

  const personData = pCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < size * size; i++) {
    const confidence = mask[i];
    const alpha = Math.min(255, Math.max(0, confidence * 280));
    personData.data[i * 4 + 3] = alpha;
  }
  pCtx.putImageData(personData, 0, 0);

  ctx.drawImage(personC, 0, 0);

  return canvas.toDataURL("image/png");
}

/**
 * 最終フォールバック: 元画像をそのまま返す
 * （楕円クリップは「顔だけ」になる問題があったため廃止）
 */
export async function simpleBackgroundReplace(
  imageDataUrl: string,
  _backgroundType: BackgroundType = "white"
): Promise<string> {
  // 背景除去に完全に失敗した場合、画像を切り取らずそのまま返す
  console.warn("All background removal methods failed, returning original image");
  return imageDataUrl;
}
