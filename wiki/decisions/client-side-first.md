# クライアントサイド優先 — コスト0で作る

> **要約**: すべての加工処理をブラウザ内で完結させる。有料APIは後から追加するオプション扱い。
> 無料で動くことを保証することで、広告収入モデルでも黒字化できる構造を作る。
>
> **最終更新**: 2026-04-07
> **関連**: [技術スタック](./tech-stack.md) / [背景除去](../implementation/background-removal.md)

## 背景

戦略書（[`purikura-app-strategy.md`](/Users/nagashimahikaru/amateru/strategy/purikura-app-strategy.md)）の結論:
- BeautyPlus（Meitu）の日本市場収益: 年9億円（主にサブスク）
- ピクトリンク（フリュー）: 年90億円（月額550円のサブスク）
- **広告のみモデルは厳しい** — サブスクとのハイブリッドが現実解

スマプリの戦略: **無料版で完全に機能する** → ユーザー数を稼ぐ → 課金機能は「AI高品質化」等のオプションで。

## 実装方針

| 機能 | クライアントサイド | 有料API（将来） |
|------|-------------------|---------------|
| カメラ撮影 | ✅ WebRTC | — |
| 顔検出 | ✅ MediaPipe Face Landmarker | — |
| 背景除去 | ✅ MediaPipe Image Segmenter | remove.bg/Replicate rembg |
| 美肌・美白 | ✅ Canvas 2D + 肌マスク | GFPGAN |
| デカ目・小顔 | ✅ Canvas 2D 放射状変形 | — |
| メイクレイヤー | ✅ Canvas描画 | BeautyGAN等 |
| LUTフィルター | ✅ 1D LUT 適用 | — |
| フレーム・デコ | ✅ Canvas 2D | — |
| 画像生成プリクラ風 | ❌ | SDXL img2img |

## コスト試算

ユーザー1000人 × 月100回撮影 = 月10万枚

- **クライアントサイドのみ**: $0/月
- **+背景除去有料API**: 月$500 (remove.bg $0.005×10万枚)
- **+GFPGAN美肌**: 月$500
- **+SDXL img2img**: 月$1,200

**結論**: クライアントサイドだけでMVPをリリースし、サブスク化された段階で有料APIを追加。

## 捨てたくない原則

1. **無料ユーザーでも楽しく使える品質** — サブスクは「さらに上」を提供
2. **オフラインで動く** — 通信不要の加工はすべてローカル
3. **プライバシー** — 顔画像をサーバーに送らない（将来のAI機能は明示的オプトイン）

## 有料API追加のタイミング

Phase 3（ユーザー5万人超え）から検討:
- 「AIプレミアム美肌」= サブスク機能
- 1回課金「超盛りモード」= 30円/枚

詳細は[有料APIリサーチ](../research/paid-apis.md)（作成予定）参照。

## 出典

- `/strategy/purikura-app-strategy.md`
- `/research/preset-and-ai-research.md` — GFPGAN $0.005/枚等のコスト情報
