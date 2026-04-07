/**
 * デカ目・小顔・キャッチライト — MediaPipe Face Meshベース
 * 468点の顔ランドマークを使って目の拡大・輪郭縮小を行う
 */

type Point = { x: number; y: number };

// MediaPipe Face Meshのランドマークインデックス
// 目の周囲のランドマーク
const LEFT_EYE_CENTER = 468; // left iris center (if available)
const RIGHT_EYE_CENTER = 473; // right iris center (if available)
// 目の輪郭（上下左右の端）
const LEFT_EYE_TOP = 159;
const LEFT_EYE_BOTTOM = 145;
const LEFT_EYE_INNER = 133;
const LEFT_EYE_OUTER = 33;
const RIGHT_EYE_TOP = 386;
const RIGHT_EYE_BOTTOM = 374;
const RIGHT_EYE_INNER = 362;
const RIGHT_EYE_OUTER = 263;
// 顎のライン
const CHIN = 152;
const JAW_LEFT = 234;
const JAW_RIGHT = 454;
const FACE_TOP = 10;

// 上唇 (口輪郭の上半分)
const UPPER_LIP = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
const LOWER_LIP = [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61];

// 下まぶた（涙袋エリア）
const LEFT_LOWER_LID = [33, 7, 163, 144, 145, 153, 154, 155, 133];
const RIGHT_LOWER_LID = [263, 249, 390, 373, 374, 380, 381, 382, 362];

// 上まぶた（アイシャドウエリア）
const LEFT_UPPER_LID = [33, 246, 161, 160, 159, 158, 157, 173, 133];
const RIGHT_UPPER_LID = [263, 466, 388, 387, 386, 385, 384, 398, 362];

// 鼻筋
const NOSE_BRIDGE = [6, 197, 195, 5, 4, 1];

/**
 * デカ目変形 — 指定中心点から放射状に拡大
 */
function enlargeRegion(
  srcData: ImageData,
  dstData: ImageData,
  centerX: number,
  centerY: number,
  radius: number,
  scale: number,
  width: number,
  height: number,
) {
  const src = srcData.data;
  const dst = dstData.data;

  for (let y = Math.max(0, Math.floor(centerY - radius)); y < Math.min(height, Math.ceil(centerY + radius)); y++) {
    for (let x = Math.max(0, Math.floor(centerX - radius)); x < Math.min(width, Math.ceil(centerX + radius)); x++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > radius) continue;

      // 中心に近いほど強く拡大、エッジでは変形なし
      const t = dist / radius;
      const smoothT = t * t * (3 - 2 * t); // smoothstep
      const localScale = 1 + (scale - 1) * (1 - smoothT);

      // 元画像のどこからピクセルを取ってくるか（逆変換）
      const srcX = centerX + dx / localScale;
      const srcY = centerY + dy / localScale;

      // バイリニア補間
      const sx = Math.floor(srcX);
      const sy = Math.floor(srcY);
      const fx = srcX - sx;
      const fy = srcY - sy;

      if (sx < 0 || sx >= width - 1 || sy < 0 || sy >= height - 1) continue;

      const i00 = (sy * width + sx) * 4;
      const i10 = (sy * width + sx + 1) * 4;
      const i01 = ((sy + 1) * width + sx) * 4;
      const i11 = ((sy + 1) * width + sx + 1) * 4;

      const dstIdx = (y * width + x) * 4;
      for (let c = 0; c < 4; c++) {
        dst[dstIdx + c] = Math.round(
          src[i00 + c] * (1 - fx) * (1 - fy) +
          src[i10 + c] * fx * (1 - fy) +
          src[i01 + c] * (1 - fx) * fy +
          src[i11 + c] * fx * fy
        );
      }
    }
  }
}

/**
 * 小顔変形 — 顎周辺を中心方向に引き締める
 */
function slimFace(
  srcData: ImageData,
  dstData: ImageData,
  faceCenterX: number,
  faceCenterY: number,
  jawY: number,
  faceWidth: number,
  slimAmount: number,
  width: number,
  height: number,
) {
  const src = srcData.data;
  const dst = dstData.data;

  // 顎の下半分のエリアを処理
  const startY = Math.floor(faceCenterY);
  const endY = Math.min(height, Math.floor(jawY + faceWidth * 0.1));

  for (let y = startY; y < endY; y++) {
    for (let x = Math.max(0, Math.floor(faceCenterX - faceWidth)); x < Math.min(width, Math.ceil(faceCenterX + faceWidth)); x++) {
      const dx = x - faceCenterX;
      const dy = y - faceCenterY;

      // 顔の下に行くほど効果が強い
      const yProgress = (y - faceCenterY) / (jawY - faceCenterY + 1);
      const yFactor = Math.min(1, yProgress * yProgress);

      // 中心からの横方向距離に応じて引き締め
      const xDist = Math.abs(dx) / faceWidth;
      const xFactor = Math.min(1, xDist);

      const shrink = 1 + slimAmount * yFactor * xFactor;
      const srcX = faceCenterX + dx * shrink;
      const srcY = y; // Y方向は変形しない

      const sx = Math.floor(srcX);
      if (sx < 0 || sx >= width - 1) continue;

      const fx = srcX - sx;
      const i0 = (y * width + sx) * 4;
      const i1 = (y * width + sx + 1) * 4;
      const dstIdx = (y * width + x) * 4;

      for (let c = 0; c < 4; c++) {
        dst[dstIdx + c] = Math.round(src[i0 + c] * (1 - fx) + src[i1 + c] * fx);
      }
    }
  }
}

/**
 * キャッチライト追加（瞳に光の反射を入れる）
 */
function addCatchlight(
  ctx: CanvasRenderingContext2D,
  eyeCenterX: number,
  eyeCenterY: number,
  eyeRadius: number,
) {
  // 主キャッチライト（上部）
  const lightX = eyeCenterX - eyeRadius * 0.2;
  const lightY = eyeCenterY - eyeRadius * 0.3;
  const lightR = eyeRadius * 0.2;

  const grad = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, lightR);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(lightX, lightY, lightR, 0, Math.PI * 2);
  ctx.fill();

  // 副キャッチライト（下部、小さい）
  const light2X = eyeCenterX + eyeRadius * 0.15;
  const light2Y = eyeCenterY + eyeRadius * 0.2;
  const light2R = eyeRadius * 0.1;

  const grad2 = ctx.createRadialGradient(light2X, light2Y, 0, light2X, light2Y, light2R);
  grad2.addColorStop(0, "rgba(255,255,255,0.7)");
  grad2.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad2;
  ctx.beginPath();
  ctx.arc(light2X, light2Y, light2R, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * チーク - 頬骨に自然なピンク
 * - 大きな羽根ぼかし（外に向かってフェードアウト）
 * - soft-light blendで肌になじませる
 * - 楕円じゃなくほぼ円形（自然なふんわり）
 */
function applyBlush(ctx: CanvasRenderingContext2D, lm: (i: number) => Point, intensity: number) {
  if (intensity <= 0) return;
  // opacityを大幅低減（コンシーラー貼り感を解消）
  const opacity = intensity * 0.18;

  const leftCheek = { x: (lm(234).x + lm(50).x) / 2, y: (lm(50).y + lm(101).y) / 2 };
  const rightCheek = { x: (lm(454).x + lm(280).x) / 2, y: (lm(280).y + lm(330).y) / 2 };
  // 半径を大きく → 羽根ぼかし強化
  const cheekRadius = Math.abs(lm(454).x - lm(234).x) * 0.28;

  ctx.save();
  // soft-light blendで肌になじませる（multiplyやsource-overより圧倒的に自然）
  ctx.globalCompositeOperation = "soft-light";

  for (const cheek of [leftCheek, rightCheek]) {
    const grad = ctx.createRadialGradient(
      cheek.x,
      cheek.y,
      cheekRadius * 0.05, // 中心から少しぼかす
      cheek.x,
      cheek.y,
      cheekRadius
    );
    grad.addColorStop(0, `rgba(255, 80, 110, ${opacity * 1.5})`);
    grad.addColorStop(0.3, `rgba(255, 100, 130, ${opacity})`);
    grad.addColorStop(0.7, `rgba(255, 130, 150, ${opacity * 0.3})`);
    grad.addColorStop(1, `rgba(255, 150, 180, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cheek.x, cheek.y, cheekRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 涙袋ハイライト - 自然な下まぶたの膨らみ
 * 細い楕円のグラデを下まぶた直下に。screen blend
 */
function applyTearBag(ctx: CanvasRenderingContext2D, lm: (i: number) => Point, intensity: number) {
  if (intensity <= 0) return;
  // opacityを下げて自然に
  const opacity = intensity * 0.28;

  for (const lidIndices of [LEFT_LOWER_LID, RIGHT_LOWER_LID]) {
    const points = lidIndices.map(lm);

    // 下まぶたの位置情報
    const eyeHeight = Math.abs(lm(145).y - lm(159).y);
    const offsetY = eyeHeight * 0.5;

    const centerX = (points[0].x + points[points.length - 1].x) / 2;
    const centerY = points[Math.floor(points.length / 2)].y + offsetY * 0.7;
    const eyeWidth = Math.abs(points[0].x - points[points.length - 1].x);

    // 横長の楕円グラデで自然なふくらみ
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, eyeWidth * 0.5);
    grad.addColorStop(0, `rgba(255, 240, 220, ${opacity})`);
    grad.addColorStop(0.5, `rgba(255, 240, 220, ${opacity * 0.4})`);
    grad.addColorStop(1, `rgba(255, 240, 220, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, eyeWidth * 0.5, eyeHeight * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * リップカラー - 自然なオーバーレイ
 * - 唇の元の色味を活かしつつ色相だけシフト
 * - overlay blendで肌になじませる
 */
function applyLip(ctx: CanvasRenderingContext2D, lm: (i: number) => Point, intensity: number) {
  if (intensity <= 0) return;
  const opacity = intensity * 0.45;

  const upperPts = UPPER_LIP.map(lm);
  const lowerPts = LOWER_LIP.map(lm);

  // 唇のポリゴンパス
  const drawLipPath = () => {
    ctx.beginPath();
    ctx.moveTo(upperPts[0].x, upperPts[0].y);
    for (let i = 1; i < upperPts.length; i++) {
      ctx.lineTo(upperPts[i].x, upperPts[i].y);
    }
    for (let i = 1; i < lowerPts.length; i++) {
      ctx.lineTo(lowerPts[i].x, lowerPts[i].y);
    }
    ctx.closePath();
  };

  ctx.save();

  // overlayで唇の元の影は活かしつつ色だけ変える
  ctx.globalCompositeOperation = "overlay";
  drawLipPath();
  ctx.fillStyle = `rgba(255, 100, 130, ${opacity})`;
  ctx.fill();

  // 自然な彩度プラス（soft-light）
  ctx.globalCompositeOperation = "soft-light";
  drawLipPath();
  ctx.fillStyle = `rgba(255, 80, 110, ${opacity * 0.6})`;
  ctx.fill();

  // 控えめなグロスハイライト
  const lipCenterX = upperPts[5].x;
  const lipCenterY = (upperPts[5].y + lowerPts[5].y) / 2;
  const lipWidth = Math.abs(upperPts[0].x - upperPts[upperPts.length - 1].x);

  ctx.globalCompositeOperation = "screen";
  const grossGrad = ctx.createRadialGradient(
    lipCenterX,
    lipCenterY - lipWidth * 0.04,
    0,
    lipCenterX,
    lipCenterY,
    lipWidth * 0.15
  );
  grossGrad.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.4})`);
  grossGrad.addColorStop(1, `rgba(255, 255, 255, 0)`);
  ctx.fillStyle = grossGrad;
  ctx.beginPath();
  ctx.ellipse(lipCenterX, lipCenterY - lipWidth * 0.02, lipWidth * 0.18, lipWidth * 0.03, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * アイシャドウ - 自然なグラデーション
 * - 上まぶたから上にじわっと広がる
 * - soft-light blendで肌になじませる
 * - クリッピングなし、ぼかし重視
 */
function applyEyeShadow(ctx: CanvasRenderingContext2D, lm: (i: number) => Point, intensity: number) {
  if (intensity <= 0) return;
  const opacity = intensity * 0.22;

  for (const lidIndices of [LEFT_UPPER_LID, RIGHT_UPPER_LID]) {
    const points = lidIndices.map(lm);
    const eyeWidth = Math.abs(points[0].x - points[points.length - 1].x);

    const centerX = (points[0].x + points[points.length - 1].x) / 2;
    // 目の中央上側
    const centerY = points[Math.floor(points.length / 2)].y - eyeWidth * 0.18;

    ctx.save();
    ctx.globalCompositeOperation = "soft-light";

    // 大きな円形ぼかしで自然に
    const grad = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      eyeWidth * 0.6
    );
    grad.addColorStop(0, `rgba(220, 130, 110, ${opacity * 1.2})`);
    grad.addColorStop(0.4, `rgba(230, 150, 130, ${opacity * 0.7})`);
    grad.addColorStop(0.8, `rgba(240, 170, 150, ${opacity * 0.2})`);
    grad.addColorStop(1, `rgba(255, 200, 180, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, eyeWidth * 0.6, eyeWidth * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * 鼻筋ハイライト - 自然な縦長グラデ
 * 細い白ラインじゃなく、縦長楕円のぼかしで「光が当たってる」感
 */
function applyNoseHighlight(ctx: CanvasRenderingContext2D, lm: (i: number) => Point, intensity: number) {
  if (intensity <= 0) return;
  const opacity = intensity * 0.2;

  const points = NOSE_BRIDGE.map(lm);
  const noseLength = Math.abs(points[0].y - points[points.length - 1].y);
  const noseCenter = points[Math.floor(points.length / 2)];

  ctx.save();
  ctx.globalCompositeOperation = "soft-light";

  const grad = ctx.createRadialGradient(
    noseCenter.x,
    noseCenter.y,
    0,
    noseCenter.x,
    noseCenter.y,
    noseLength * 0.6
  );
  grad.addColorStop(0, `rgba(255, 250, 240, ${opacity * 1.5})`);
  grad.addColorStop(0.5, `rgba(255, 250, 240, ${opacity * 0.5})`);
  grad.addColorStop(1, `rgba(255, 250, 240, 0)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(noseCenter.x, noseCenter.y, noseLength * 0.12, noseLength * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export type MakeupValues = {
  blush: number;       // 0-100 チーク
  tearBag: number;     // 0-100 涙袋
  lip: number;         // 0-100 リップ
  eyeShadow: number;   // 0-100 アイシャドウ
  noseHighlight: number; // 0-100 鼻筋
};

export const DEFAULT_MAKEUP: MakeupValues = {
  blush: 0,
  tearBag: 0,
  lip: 0,
  eyeShadow: 0,
  noseHighlight: 0,
};

export type MakeupPresetId = "none" | "kirachuru" | "sarapuf" | "vivikawa" | "junyoku" | "natural";

export const MAKEUP_PRESETS: { id: MakeupPresetId; name: string; icon: string; values: MakeupValues }[] = [
  { id: "none", name: "なし", icon: "🚫", values: { blush: 0, tearBag: 0, lip: 0, eyeShadow: 0, noseHighlight: 0 } },
  { id: "natural", name: "ナチュ盛り", icon: "🌿", values: { blush: 25, tearBag: 30, lip: 25, eyeShadow: 15, noseHighlight: 15 } },
  { id: "kirachuru", name: "キラちゅる", icon: "✨", values: { blush: 45, tearBag: 65, lip: 55, eyeShadow: 50, noseHighlight: 35 } },
  { id: "sarapuf", name: "さらパフ", icon: "🌸", values: { blush: 60, tearBag: 50, lip: 40, eyeShadow: 35, noseHighlight: 25 } },
  { id: "vivikawa", name: "ビビかわ", icon: "💖", values: { blush: 70, tearBag: 60, lip: 65, eyeShadow: 60, noseHighlight: 30 } },
  { id: "junyoku", name: "純欲", icon: "🍒", values: { blush: 35, tearBag: 75, lip: 50, eyeShadow: 25, noseHighlight: 40 } },
];

/**
 * 顔ランドマークを取得（メイク・肌マスク用に再利用可能）
 */
export async function detectFaceLandmarks(
  imageDataUrl: string,
  size: number = 2048,
): Promise<{ landmarks: Array<{ x: number; y: number }>[] | null; canvas: HTMLCanvasElement }> {
  const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );
  const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
      delegate: "GPU",
    },
    runningMode: "IMAGE",
    numFaces: 4,
  });

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = imageDataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, size, size);

  const result = faceLandmarker.detect(canvas);
  faceLandmarker.close();

  return {
    landmarks: result.faceLandmarks?.length > 0 ? result.faceLandmarks : null,
    canvas,
  };
}

/**
 * 既に変形済みの画像にメイクだけを後から適用
 */
export async function applyMakeupOnly(
  imageDataUrl: string,
  makeup: MakeupValues,
): Promise<string> {
  const size = 2048;
  try {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
        delegate: "GPU",
      },
      runningMode: "IMAGE",
      numFaces: 4,
    });

    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = imageDataUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, size, size);

    const result = faceLandmarker.detect(canvas);
    faceLandmarker.close();

    if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
      return imageDataUrl;
    }

    for (const landmarks of result.faceLandmarks) {
      const lm = (i: number): Point => ({
        x: landmarks[i].x * size,
        y: landmarks[i].y * size,
      });
      applyEyeShadow(ctx, lm, makeup.eyeShadow / 100);
      applyTearBag(ctx, lm, makeup.tearBag / 100);
      applyBlush(ctx, lm, makeup.blush / 100);
      applyNoseHighlight(ctx, lm, makeup.noseHighlight / 100);
      applyLip(ctx, lm, makeup.lip / 100);
    }

    return canvas.toDataURL("image/png");
  } catch (err) {
    console.error("Makeup application failed:", err);
    return imageDataUrl;
  }
}

/**
 * 顔検出+デカ目+小顔+キャッチライト+メイクアップを適用
 */
export async function applyFaceTransform(
  imageDataUrl: string,
  eyeScale: number = 1.3,      // 目の拡大率（1.3 = 30%拡大）
  faceSlim: number = 0.08,     // 小顔の強さ（0.08 = 8%引き締め）
  makeup: MakeupValues = DEFAULT_MAKEUP,
): Promise<string> {
  const size = 2048;

  try {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
        delegate: "GPU",
      },
      runningMode: "IMAGE",
      numFaces: 4,
    });

    // 画像をcanvasに読み込み
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = imageDataUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, size, size);

    // 顔ランドマーク検出
    const result = faceLandmarker.detect(canvas);
    faceLandmarker.close();

    if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
      console.warn("No face detected");
      return imageDataUrl; // 顔が見つからなければそのまま返す
    }

    // 各顔に対してデカ目・小顔を適用
    for (const landmarks of result.faceLandmarks) {
      const lm = (i: number): Point => ({
        x: landmarks[i].x * size,
        y: landmarks[i].y * size,
      });

      // 左目の中心と半径を計算
      const leftEyeTop = lm(LEFT_EYE_TOP);
      const leftEyeBottom = lm(LEFT_EYE_BOTTOM);
      const leftEyeInner = lm(LEFT_EYE_INNER);
      const leftEyeOuter = lm(LEFT_EYE_OUTER);
      const leftEyeCenter: Point = {
        x: (leftEyeInner.x + leftEyeOuter.x) / 2,
        y: (leftEyeTop.y + leftEyeBottom.y) / 2,
      };
      const leftEyeRadius = Math.max(
        Math.abs(leftEyeOuter.x - leftEyeInner.x) / 2,
        Math.abs(leftEyeBottom.y - leftEyeTop.y) / 2
      ) * 1.8;

      // 右目
      const rightEyeTop = lm(RIGHT_EYE_TOP);
      const rightEyeBottom = lm(RIGHT_EYE_BOTTOM);
      const rightEyeInner = lm(RIGHT_EYE_INNER);
      const rightEyeOuter = lm(RIGHT_EYE_OUTER);
      const rightEyeCenter: Point = {
        x: (rightEyeInner.x + rightEyeOuter.x) / 2,
        y: (rightEyeTop.y + rightEyeBottom.y) / 2,
      };
      const rightEyeRadius = Math.max(
        Math.abs(rightEyeOuter.x - rightEyeInner.x) / 2,
        Math.abs(rightEyeBottom.y - rightEyeTop.y) / 2
      ) * 1.8;

      // 顔の中心と幅
      const chin = lm(CHIN);
      const faceTop = lm(FACE_TOP);
      const jawLeft = lm(JAW_LEFT);
      const jawRight = lm(JAW_RIGHT);
      const faceCenter: Point = {
        x: (jawLeft.x + jawRight.x) / 2,
        y: (faceTop.y + chin.y) / 2,
      };
      const faceWidth = Math.abs(jawRight.x - jawLeft.x) / 2;

      // デカ目適用
      const imgData = ctx.getImageData(0, 0, size, size);
      const dstData = new ImageData(new Uint8ClampedArray(imgData.data), size, size);

      enlargeRegion(imgData, dstData, leftEyeCenter.x, leftEyeCenter.y, leftEyeRadius, eyeScale, size, size);
      // dstDataを元にして右目も
      const imgData2 = new ImageData(new Uint8ClampedArray(dstData.data), size, size);
      enlargeRegion(imgData2, dstData, rightEyeCenter.x, rightEyeCenter.y, rightEyeRadius, eyeScale, size, size);

      // 小顔適用
      const imgData3 = new ImageData(new Uint8ClampedArray(dstData.data), size, size);
      slimFace(imgData3, dstData, faceCenter.x, faceCenter.y, chin.y, faceWidth, faceSlim, size, size);

      ctx.putImageData(dstData, 0, 0);

      // キャッチライト追加
      addCatchlight(ctx, leftEyeCenter.x, leftEyeCenter.y, leftEyeRadius * 0.5);
      addCatchlight(ctx, rightEyeCenter.x, rightEyeCenter.y, rightEyeRadius * 0.5);

      // メイクアップ適用（変形後のランドマークを再取得しないので、若干ズレるが許容範囲）
      applyEyeShadow(ctx, lm, makeup.eyeShadow / 100);
      applyTearBag(ctx, lm, makeup.tearBag / 100);
      applyBlush(ctx, lm, makeup.blush / 100);
      applyNoseHighlight(ctx, lm, makeup.noseHighlight / 100);
      applyLip(ctx, lm, makeup.lip / 100);
    }

    return canvas.toDataURL("image/png");
  } catch (err) {
    console.error("Face transform failed:", err);
    return imageDataUrl;
  }
}
