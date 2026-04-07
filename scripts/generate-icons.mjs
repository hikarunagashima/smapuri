import sharp from "sharp";
import { writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, "..", "public");

// スマプリアイコンSVG — テキストを手書きパス風に
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF6EB4"/>
      <stop offset="50%" stop-color="#FF4DA6"/>
      <stop offset="100%" stop-color="#C77DFF"/>
    </linearGradient>
  </defs>

  <!-- 背景 -->
  <rect x="0" y="0" width="512" height="512" rx="115" fill="url(#bg)"/>

  <!-- 内側のハイライト -->
  <rect x="16" y="16" width="480" height="480" rx="100" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>

  <!-- 中央のキラキラ星（大） -->
  <g fill="#FFFFFF">
    <path d="M 256 120
             L 282 210
             L 378 220
             L 300 275
             L 328 370
             L 256 315
             L 184 370
             L 212 275
             L 134 220
             L 230 210 Z"/>
  </g>

  <!-- 小さな装飾の星 -->
  <g fill="#FFE8F0" opacity="0.9">
    <path d="M 100 100 L 108 118 L 127 120 L 112 132 L 117 150 L 100 140 L 83 150 L 88 132 L 73 120 L 92 118 Z"/>
    <path d="M 412 100 L 420 118 L 439 120 L 424 132 L 429 150 L 412 140 L 395 150 L 400 132 L 385 120 L 404 118 Z"/>
    <path d="M 100 412 L 108 430 L 127 432 L 112 444 L 117 462 L 100 452 L 83 462 L 88 444 L 73 432 L 92 430 Z"/>
    <path d="M 412 412 L 420 430 L 439 432 L 424 444 L 429 462 L 412 452 L 395 462 L 400 444 L 385 432 L 404 430 Z"/>
  </g>

  <!-- 中央の小さなハート -->
  <path d="M 256 450
           C 256 430, 240 420, 228 430
           C 216 440, 220 455, 256 480
           C 292 455, 296 440, 284 430
           C 272 420, 256 430, 256 450 Z"
        fill="#FFE8F0" opacity="0.95"/>
</svg>`;

// Maskable版（safe area 80%に収まるように）
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bgm" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF6EB4"/>
      <stop offset="50%" stop-color="#FF4DA6"/>
      <stop offset="100%" stop-color="#C77DFF"/>
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="512" height="512" fill="url(#bgm)"/>

  <!-- 中央の大きな星（safe area 256px中央に） -->
  <g fill="#FFFFFF" transform="translate(0, 0)">
    <path d="M 256 160
             L 280 235
             L 358 245
             L 295 290
             L 318 365
             L 256 320
             L 194 365
             L 217 290
             L 154 245
             L 232 235 Z"/>
  </g>

  <!-- 中央の小さなハート -->
  <path d="M 256 395
           C 256 380, 242 372, 232 382
           C 222 392, 226 405, 256 425
           C 286 405, 290 392, 280 382
           C 270 372, 256 380, 256 395 Z"
        fill="#FFE8F0" opacity="0.95"/>
</svg>`;

async function generatePng(svgString, size, filename) {
  const buffer = Buffer.from(svgString);
  const pngBuffer = await sharp(buffer, { density: 300 })
    .resize(size, size)
    .png()
    .toBuffer();
  await writeFile(join(publicDir, filename), pngBuffer);
  console.log(`✓ Generated ${filename} (${size}x${size})`);
}

async function main() {
  await generatePng(iconSvg, 192, "icon-192.png");
  await generatePng(iconSvg, 512, "icon-512.png");
  await generatePng(iconSvg, 180, "apple-touch-icon.png");
  await generatePng(maskableSvg, 512, "icon-maskable-512.png");
  await generatePng(iconSvg, 32, "favicon-32.png");
  console.log("🎉 All icons generated!");
}

main().catch(console.error);
