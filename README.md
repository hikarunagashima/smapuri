# ✨ スマプリ (SmaPuri)

> スマホでプリクラ撮り放題 — オープンソースのプリクラ風カメラPWA

[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue)](https://react.dev/)

中学生〜高校生のお小遣いを救う、無料・オープンソースのプリクラPWA。
スマホで撮影 → 6種類のメイクプリセットから選択 → 細かく調整 → 落書き → 保存。
プリクラ機に行けない地方/夜/1人でも、本物っぽいプリクラ風画像が完成する。

---

## 🎯 機能

### 📸 撮影
- フロント/リアカメラ切替
- HTTPS必須（カメラAPI）

### 🎨 顔加工（クライアントサイド完結、コスト0）
- **デカ目** — MediaPipe Face Landmarker (478点) で目を放射状拡大
- **小顔** — 顎ラインを中心方向に縮小
- **美肌** — 高周波分離スキンスムージング（フリュー方式）
- **肌マスク** — 顔輪郭から目・眉・唇を引いた「肌だけ」マスクで部位限定処理
- **キャッチライト** — 瞳に光の反射

### 💄 メイクプリセット 6種
- 🚫 なし / 🌿 ナチュ盛り / ✨ キラちゅる / 🌸 さらパフ / 💖 ビビかわ / 🍒 純欲
- 各プリセットは縦スクロールで一目比較
- チーク・涙袋・リップ・アイシャドウ・鼻筋ハイライトを Canvas 描画

### ✨ LUTフィルター
- オリジナル / ナチュラル / プリクラ / フィルム / 韓国風 / Y2K
- 1D LUTでLightroom的なプリセット切替

### 🎨 細かい調整
- 美白・デカ目・小顔・なめらか・ぼかし・ふんわり・影けし・ピンクトーン
- リアルタイムCSSフィルター + デバウンスCanvas処理

### 🖍 らくがき
- ペン4種類: ふつう / ネオン / フチ / 消しゴム × 8色 × 3太さ
- スタンプ20個: ハート・キラキラ・リボン・動物・スイーツ
- テキスト入力: 日本語IME対応 + フチ付き
- Undo/Redo (最大30手) + 全消し

### 🌅 背景除去
- **Transformers.js + briaai/RMBG-1.4** (Hugging Face公式モデル)
- ブラウザWASM/WebGPU、商用可、無料
- 5種類の背景: ホワイト / ピンク / ピンクグラデ / ブルーグラデ / ラベンダー

### 🎀 デコ・フレーム
- 4種類のフレーム + 3種類のスタンプ

### 💾 保存
- 2048×2048 PNG出力
- Web Share API / `<a download>` フォールバック

### 📲 PWA
- ホーム画面追加対応
- ネオンピンクのアプリアイコン
- スタンドアロンモード

---

## 🛠 技術スタック

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.2.1 (webpack mode) |
| UI | React 19.2.4 + TypeScript 5 + Tailwind CSS 4 |
| Camera | `navigator.mediaDevices.getUserMedia` |
| Face AI | `@mediapipe/tasks-vision` (Face Landmarker, 478点) |
| 背景除去 | `@huggingface/transformers` + `briaai/RMBG-1.4` |
| 落書き | `react-konva` + `konva` |
| 画像処理 | Canvas 2D API（ピクセル単位 + 高周波分離） |
| PWA | Next.js manifest + Service Worker |

**完全無料、ブラウザ内完結、外部API一切なし。**

---

## 🚀 セットアップ

### 必要なもの
- **Node.js 22+** （Next.js 16の要求）
- **macOS / Linux / WSL**

### インストール

```bash
git clone https://github.com/hikarunagashima/smapuri.git
cd smapuri
npm install
```

### 起動（開発）

```bash
npm run dev
```

→ http://localhost:3001 で起動

### スマホからのテスト
カメラ機能はHTTPSが必要。次のいずれかで:

#### 1. Cloudflare Tunnel（推奨、無料）
```bash
brew install cloudflared
cloudflared tunnel --url http://localhost:3001
```
→ 表示される `https://xxxx.trycloudflare.com` をスマホで開く

#### 2. ngrok
```bash
brew install ngrok
ngrok config add-authtoken YOUR_TOKEN
ngrok http 3001
```

#### 3. 同じWi-Fi経由
```bash
# PCのIPアドレスを確認
ipconfig getifaddr en0
```
→ `https://192.168.x.x:3001`（HTTPS未対応のため自己署名証明書が必要）

---

## 📁 プロジェクト構造

```
purikura/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # ルートレイアウト
│   │   ├── page.tsx           # メインステートマシン
│   │   ├── manifest.ts        # PWA manifest
│   │   ├── globals.css        # Tailwind + プリクラテーマ
│   │   └── api/
│   │       └── transform/     # AI画像生成API（オプション）
│   ├── components/
│   │   ├── StartView.tsx      # スタート画面
│   │   ├── CameraView.tsx     # カメラ撮影
│   │   ├── LoadingView.tsx    # 加工中
│   │   ├── PresetGallery.tsx  # 6種プリセット選択
│   │   ├── EditView.tsx       # 詳細編集（4タブ）
│   │   ├── LUTPresetSelector.tsx  # LUTフィルター
│   │   ├── AdjustmentPanel.tsx    # スライダー調整 + メイク
│   │   ├── DoodleCanvas.tsx       # react-konva 落書き
│   │   ├── DoodleToolbar.tsx      # 落書きツール
│   │   └── TemplateSelector.tsx   # フレーム・デコ
│   ├── hooks/
│   │   ├── useCamera.ts       # getUserMedia
│   │   └── useTransform.ts    # 加工パイプライン
│   └── lib/
│       ├── face-transform.ts        # デカ目・小顔・メイク
│       ├── skin-mask.ts             # 肌マスク生成
│       ├── highpass-smooth.ts       # 高周波分離スムージング
│       ├── adjustments.ts           # フィルター調整
│       ├── lut.ts                   # LUTプリセット
│       ├── background-removal.ts    # 背景除去 (RMBG-1.4)
│       ├── canvas.ts                # フレーム・スタンプ描画
│       ├── doodle-types.ts          # 落書き型定義
│       └── download.ts              # 画像保存
├── wiki/                  # 永続ナレッジベース（Karpathy LLM Wiki）
├── public/
│   ├── icon-*.png         # PWAアイコン
│   ├── sw.js              # Service Worker
│   └── templates/         # フレーム素材
├── DESIGN.md              # デザインシステム
├── CLAUDE.md              # AI開発者向け起動指示
├── README.md              # このファイル
└── package.json
```

---

## 🤝 開発に参加する

### コミットメッセージ
- `feat:` 新機能
- `fix:` バグ修正
- `refactor:` リファクタ
- `docs:` ドキュメント
- `style:` UI調整

### ローカル開発の流れ
```bash
# ブランチを切る
git checkout -b feat/your-feature

# 開発
npm run dev

# 動作確認 → コミット
git add .
git commit -m "feat: 新機能の追加"

# プッシュしてPR
git push origin feat/your-feature
```

### 参照ドキュメント
- [DESIGN.md](./DESIGN.md) — UIデザインシステム
- [wiki/INDEX.md](./wiki/INDEX.md) — 開発知見の永続ナレッジベース
- [CLAUDE.md](./CLAUDE.md) — AI開発エージェント向け起動指示

---

## 🎨 デザイン原則

- **モバイル専用** — 375px幅基準、横向き非対応
- **丸ゴシックフォント** — Rounded Mplus 1c（中学生にも親しみやすい）
- **ぷくぷくボタン** — プリクラ機UI風の立体ボタン
- **ネオンピンク × パステル** — Y2K × ゆめかわのハイブリッド
- **絵文字を装飾要素に** — UIアイコンとして積極活用

---

## 🧠 開発の哲学

1. **クライアントサイド優先** — 無料で動くことを最重視
2. **Wiki + Ghost** — 永続ナレッジ + エピソード記憶の二重メモリ
3. **コミュニティ駆動** — ユーザーがテンプレートを投稿できる将来構想

---

## 📜 ライセンス

[MIT License](./LICENSE) — 商用利用可、改変・再配布自由

---

## 🙏 Credits

- **アプリ開発**: 天照 (Amateru) / 長島光
- **AI開発エージェント**: Claude (Anthropic)
- **背景除去モデル**: [briaai/RMBG-1.4](https://huggingface.co/briaai/RMBG-1.4)
- **顔ランドマーク**: [MediaPipe](https://github.com/google/mediapipe)
- **落書き**: [react-konva](https://github.com/konvajs/react-konva)
- **絵文字**: Twemoji / システム絵文字

---

## 📧 連絡

質問・要望・コラボ依頼は Issues か PR から。

**プリクラ機に行けない君のために、世界に1つのスマホプリクラを。** ✨💖
