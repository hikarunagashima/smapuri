# 技術スタック

> **要約**: Next.js 16 (webpack mode) + React 19 + TypeScript + Tailwind 4 + MediaPipe Tasks Vision + Canvas 2D API。
> すべてクライアントサイドで完結、コスト0を前提。
>
> **最終更新**: 2026-04-07
> **関連**: [クライアントサイド優先](./client-side-first.md) / [2段階UX](./two-stage-ux.md)

## 構成

| レイヤー | 技術 | 理由 |
|---------|------|------|
| Framework | Next.js 16.2.1 (**webpack**モード) | lightwork-centerと統一。Turbopackがnode spawn問題で不可 |
| UI | React 19.2.4 + TypeScript 5 | 標準 |
| Style | Tailwind CSS 4 + 丸ゴシックフォント | [DESIGN.md](../../DESIGN.md) |
| Camera | `navigator.mediaDevices.getUserMedia` | HTTPS必須 |
| Face AI | `@mediapipe/tasks-vision` (Face Landmarker) | 478点ランドマーク、WASM |
| Background removal | `@mediapipe/tasks-vision` (Image Segmenter) | Selfie Segmentation model |
| 画像処理 | Canvas 2D API（getImageData/putImageData） | GPU不要、全ブラウザ互換 |
| PWA | `manifest.ts` + service worker | ホーム画面追加対応 |

## 依存パッケージ

```json
{
  "next": "16.2.1",
  "react": "19.2.4",
  "@mediapipe/tasks-vision": "latest",
  "@mediapipe/selfie_segmentation": "^0.1.1675465747",
  "replicate": "^1.0.1",
  "sharp": "(自動)",
  "tailwindcss": "^4"
}
```

## 環境制約

### Node.js
- **Node 22必須**（Next.js 16が要求）
- nvm経由でのPATH設定が必要（`dev.sh`）

### Dev Server
- `--webpack`フラグ必須（`--turbopack`はnode spawn失敗）
- Port 3001固定

### HTTPS
- カメラ利用にはHTTPSが必要
- 開発中はCloudflare Tunnel利用（[cloudflare-tunnel.md](../operations/cloudflare-tunnel.md)）

## 起動方法

```bash
bash /Users/nagashimahikaru/amateru/purikura/dev.sh
# or via Claude Preview
preview_start("purikura-dev")
```

## 捨てた選択肢

- **Vite React** — Next.jsで統一したほうが保守性が高い
- **Turbopack** — node spawn問題で撤退
- **OpenAI gpt-image-1** — コスト高すぎ（$0.04-0.08/枚）
- **React Native** — PWAで十分、必要ならCapacitorでラップ

## 出典

- `/research/purikura-precision-research.md` — MediaPipe選定理由
- [Next.js 16 docs](../../../lightwork-center/node_modules/next/dist/docs/)
