export type FrameTemplate = {
  id: string;
  name: string;
  icon: string;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
};

export type StampTemplate = {
  id: string;
  name: string;
  icon: string;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
};

// ---- Frame drawing functions ----

function drawHeartFrame(ctx: CanvasRenderingContext2D, s: number) {
  ctx.strokeStyle = "#FF69B4";
  ctx.lineWidth = s * 0.024;
  roundRect(ctx, s * 0.02, s * 0.02, s * 0.96, s * 0.96, s * 0.04);
  ctx.stroke();

  ctx.strokeStyle = "#FFB6C1";
  ctx.lineWidth = s * 0.004;
  roundRect(ctx, s * 0.044, s * 0.044, s * 0.912, s * 0.912, s * 0.028);
  ctx.stroke();

  // Corner hearts
  const positions = [
    [s * 0.07, s * 0.07],
    [s * 0.93, s * 0.07],
    [s * 0.07, s * 0.93],
    [s * 0.93, s * 0.93],
  ];
  ctx.fillStyle = "#FF69B4";
  ctx.globalAlpha = 0.7;
  for (const [x, y] of positions) {
    drawHeart(ctx, x, y, s * 0.04);
  }
  ctx.globalAlpha = 1.0;
}

function drawRibbonFrame(ctx: CanvasRenderingContext2D, s: number) {
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, "#FF69B4");
  grad.addColorStop(0.5, "#DA70D6");
  grad.addColorStop(1, "#FF69B4");
  ctx.strokeStyle = grad;
  ctx.lineWidth = s * 0.02;
  roundRect(ctx, s * 0.016, s * 0.016, s * 0.968, s * 0.968, s * 0.048);
  ctx.stroke();

  // Top ribbon
  const cx = s * 0.5;
  ctx.fillStyle = "#FF69B4";
  ctx.globalAlpha = 0.8;
  drawEllipse(ctx, cx - s * 0.06, s * 0.024, s * 0.04, s * 0.02);
  drawEllipse(ctx, cx + s * 0.06, s * 0.024, s * 0.04, s * 0.02);
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = "#DB2777";
  ctx.fillRect(cx - s * 0.02, s * 0.01, s * 0.04, s * 0.028);
}

function drawStarsFrame(ctx: CanvasRenderingContext2D, s: number) {
  ctx.strokeStyle = "#FFD700";
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = s * 0.016;
  roundRect(ctx, s * 0.024, s * 0.024, s * 0.952, s * 0.952, s * 0.036);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  ctx.strokeStyle = "#FFC0CB";
  ctx.lineWidth = s * 0.004;
  roundRect(ctx, s * 0.04, s * 0.04, s * 0.92, s * 0.92, s * 0.028);
  ctx.stroke();

  // Stars
  ctx.fillStyle = "#FFD700";
  ctx.globalAlpha = 0.7;
  const starPositions = [
    [s * 0.06, s * 0.06, s * 0.04],
    [s * 0.94, s * 0.05, s * 0.035],
    [s * 0.05, s * 0.94, s * 0.03],
    [s * 0.94, s * 0.94, s * 0.045],
    [s * 0.5, s * 0.04, s * 0.025],
    [s * 0.04, s * 0.5, s * 0.022],
    [s * 0.96, s * 0.5, s * 0.028],
    [s * 0.5, s * 0.96, s * 0.025],
  ];
  for (const [x, y, sz] of starPositions) {
    drawStar4(ctx, x, y, sz);
  }
  ctx.globalAlpha = 1.0;
}

function drawFlowerFrame(ctx: CanvasRenderingContext2D, s: number) {
  ctx.strokeStyle = "#FFB6C1";
  ctx.lineWidth = s * 0.018;
  roundRect(ctx, s * 0.02, s * 0.02, s * 0.96, s * 0.96, s * 0.044);
  ctx.stroke();

  // Corner flowers
  ctx.globalAlpha = 0.7;
  const corners = [
    [s * 0.06, s * 0.06],
    [s * 0.94, s * 0.06],
    [s * 0.06, s * 0.94],
    [s * 0.94, s * 0.94],
  ];
  for (const [x, y] of corners) {
    drawFlower(ctx, x, y, s * 0.025);
  }
  ctx.globalAlpha = 1.0;
}

// ---- Stamp drawing functions ----

function drawSparkleStars(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#FFD700";
  ctx.globalAlpha = 0.7;
  const positions = [
    [s * 0.05, s * 0.08, s * 0.06],
    [s * 0.85, s * 0.06, s * 0.07],
    [s * 0.9, s * 0.8, s * 0.055],
    [s * 0.1, s * 0.85, s * 0.065],
    [s * 0.48, s * 0.12, s * 0.045],
    [s * 0.75, s * 0.4, s * 0.05],
    [s * 0.2, s * 0.5, s * 0.04],
    [s * 0.6, s * 0.75, s * 0.055],
  ];
  for (const [x, y, sz] of positions) {
    drawStar4(ctx, x, y, sz);
  }
  ctx.globalAlpha = 1.0;
}

function drawSparkleHearts(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#FF69B4";
  ctx.globalAlpha = 0.6;
  const positions = [
    [s * 0.08, s * 0.1, s * 0.035],
    [s * 0.88, s * 0.08, s * 0.04],
    [s * 0.92, s * 0.82, s * 0.03],
    [s * 0.12, s * 0.88, s * 0.038],
    [s * 0.5, s * 0.15, s * 0.025],
    [s * 0.78, s * 0.45, s * 0.03],
    [s * 0.22, s * 0.55, s * 0.028],
    [s * 0.62, s * 0.78, s * 0.032],
  ];
  for (const [x, y, sz] of positions) {
    drawHeart(ctx, x, y, sz);
  }
  ctx.globalAlpha = 1.0;
}

function drawSparkleLight(ctx: CanvasRenderingContext2D, s: number) {
  const positions = [
    [s * 0.08, s * 0.1, s * 0.03],
    [s * 0.88, s * 0.08, s * 0.035],
    [s * 0.92, s * 0.82, s * 0.025],
    [s * 0.12, s * 0.88, s * 0.032],
    [s * 0.5, s * 0.15, s * 0.022],
    [s * 0.78, s * 0.45, s * 0.028],
    [s * 0.22, s * 0.55, s * 0.02],
    [s * 0.62, s * 0.78, s * 0.03],
  ];
  for (const [x, y, r] of positions) {
    // Glow
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.3)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, Math.PI * 2);
    ctx.fill();

    // Rays
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 1.5;
    for (let a = 0; a < 8; a++) {
      const angle = (a * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * r * 0.6, y + Math.sin(angle) * r * 0.6);
      ctx.lineTo(x + Math.cos(angle) * r * 1.8, y + Math.sin(angle) * r * 1.8);
      ctx.stroke();
    }
  }
}

// ---- Helper shapes ----

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.beginPath();
  const topY = cy - size * 0.4;
  ctx.moveTo(cx, cy + size);
  ctx.bezierCurveTo(cx - size * 1.5, cy - size * 0.2, cx - size * 0.8, topY - size * 0.6, cx, topY + size * 0.2);
  ctx.bezierCurveTo(cx + size * 0.8, topY - size * 0.6, cx + size * 1.5, cy - size * 0.2, cx, cy + size);
  ctx.fill();
  ctx.restore();
}

function drawStar4(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size * 0.3, cy - size * 0.3);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx + size * 0.3, cy + size * 0.3);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size * 0.3, cy + size * 0.3);
  ctx.lineTo(cx - size, cy);
  ctx.lineTo(cx - size * 0.3, cy - size * 0.3);
  ctx.closePath();
  ctx.fill();
}

function drawEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlower(ctx: CanvasRenderingContext2D, cx: number, cy: number, petalR: number) {
  const colors = ["#FFB6C1", "#FF69B4"];
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const px = cx + Math.cos(angle) * petalR;
    const py = cy + Math.sin(angle) * petalR;
    ctx.fillStyle = colors[i % 2];
    ctx.beginPath();
    ctx.arc(px, py, petalR * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(cx, cy, petalR * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Template definitions ----

export const FRAMES: FrameTemplate[] = [
  { id: "none", name: "なし", icon: "", draw: () => {} },
  { id: "heart", name: "ハート", icon: "💗", draw: drawHeartFrame },
  { id: "ribbon", name: "リボン", icon: "🎀", draw: drawRibbonFrame },
  { id: "stars", name: "スター", icon: "⭐", draw: drawStarsFrame },
  { id: "flower", name: "フラワー", icon: "🌸", draw: drawFlowerFrame },
];

export const STAMPS: StampTemplate[] = [
  { id: "none", name: "なし", icon: "", draw: () => {} },
  { id: "sparkle-star", name: "キラキラ", icon: "✨", draw: drawSparkleStars },
  { id: "sparkle-heart", name: "ハート", icon: "💕", draw: drawSparkleHearts },
  { id: "sparkle-light", name: "光", icon: "💡", draw: drawSparkleLight },
];

// ---- Composite function ----

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function compositeImage(
  transformedImageUrl: string,
  frameId: string,
  stampId: string,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  const size = 2048;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Draw transformed image
  const mainImg = await loadImage(transformedImageUrl);
  ctx.drawImage(mainImg, 0, 0, size, size);

  // Draw stamps
  const stamp = STAMPS.find((s) => s.id === stampId);
  if (stamp && stamp.id !== "none") {
    stamp.draw(ctx, size);
  }

  // Draw frame
  const frame = FRAMES.find((f) => f.id === frameId);
  if (frame && frame.id !== "none") {
    frame.draw(ctx, size);
  }

  return canvas;
}
