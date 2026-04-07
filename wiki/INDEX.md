# 📚 スマプリ Wiki — INDEX

> **このwikiは何？**
> スマプリ（スマホでプリクラ撮り放題PWA）の永続ナレッジベース。
> リサーチ・設計判断・実装詳細をLLMが育てる。
>
> **規約**: [SCHEMA.md](./SCHEMA.md) を先に読む
> **最終更新**: 2026-04-07

---

## 🎯 Concepts（概念・ドメイン知識）

| ページ | 要約 |
|--------|------|
| [プリクラの本質](./concepts/purikura-essence.md) | プリクラを「プリクラ」たらしめる7レイヤーの加工構造 |
| [プリクラ史](./concepts/purikura-history.md) | 1995年誕生から2026年までの変遷と機種別特徴 |
| [ターゲット層](./concepts/target-users.md) | 10代女子が中心、空白地帯は「プリ機に行けない層」 |

## 💡 Decisions（設計判断）

| ページ | 要約 |
|--------|------|
| [技術スタック](./decisions/tech-stack.md) | Next.js 16 + React 19 + MediaPipe + Canvas 2D |
| [2段階UX](./decisions/two-stage-ux.md) | ギャラリー選択→詳細編集。認知負荷を下げる |
| [クライアントサイド優先](./decisions/client-side-first.md) | 無料で動くことを最重視。有料APIは後から追加 |
| [アプリ名「スマプリ」](./decisions/app-name.md) | 中学生に刺さる短い日本語 |

## 🛠 Implementation（実装詳細）

| ページ | 要約 |
|--------|------|
| [顔変形（デカ目・小顔）](./implementation/face-transform.md) | MediaPipe Face Landmarker + Canvas放射状拡大 |
| [肌マスク](./implementation/skin-mask.md) | 顔輪郭から目・唇・眉を引いた「肌だけ」マスク |
| [メイクレイヤー](./implementation/makeup-layers.md) | チーク・涙袋・リップ・アイシャドウ・鼻筋 |
| [LUTプリセット](./implementation/lut-presets.md) | 1D LUTで6種類のフィルター |
| [背景除去](./implementation/background-removal.md) | MediaPipe Image Segmenter |
| [画像調整パイプライン](./implementation/adjustment-pipeline.md) | CSS filter即時 + Canvas debounce |

## 🔍 Research（リサーチサマリ）

| ページ | 原データ |
|--------|----------|
| [競合分析](./research/competitor-analysis.md) | `/research/purikura-deep-research.md` |
| [プリ機の加工機能](./research/purikura-features.md) | `/research/purikura-features-replication.md` |
| [メイクアップ手法](./research/makeup-techniques.md) | `/research/purikura-makeup-deep-research.md` |
| [高精度加工技術](./research/precision-techniques.md) | `/research/purikura-precision-research.md` |
| [LUT・AI画像生成](./research/lut-and-ai.md) | `/research/preset-and-ai-research.md` |
| [有料API比較](./research/paid-apis.md) | `/research/paid-api-research.md`（作成中）|
| [調整UI調査](./research/edit-ui.md) | `/research/purikura-edit-ui-research.md` |
| [落書き機能仕様](./research/doodle-features.md) | `/research/purikura-doodle-research.md` |

## 🚀 Operations（運用）

| ページ | 要約 |
|--------|------|
| [記憶システム（Wiki + Ghost）](./operations/memory-systems.md) | 二重記憶システムの使い分け |
| [PWAインストール](./operations/pwa-install.md) | iOS/Androidでホーム画面追加する手順 |
| [Cloudflareトンネル](./operations/cloudflare-tunnel.md) | 開発中のスマホテスト方法 |
| [Capacitorネイティブ化](./operations/capacitor-native.md) | PWA→ネイティブアプリ化の手順 |

---

## 📝 最近の更新

| 日付 | ページ | 内容 |
|------|--------|------|
| 2026-04-07 | [doodle-features.md](./research/doodle-features.md) | 落書き機能リサーチ完了。react-konva推奨、MVP仕様・骨組みコード確定 |
| 2026-04-07 | wiki全体 | Karpathy LLM Wikiパターンで初期化 |
| 2026-04-07 | [two-stage-ux.md](./decisions/two-stage-ux.md) | プリセットギャラリー→詳細編集の2段階UXに変更 |
| 2026-04-07 | [skin-mask.md](./implementation/skin-mask.md) | 肌マスクで加工を肌限定に |
| 2026-04-07 | [makeup-layers.md](./implementation/makeup-layers.md) | 5種類のメイクレイヤー追加 |

---

## 🔗 外部参照

- **プロジェクトルート**: `/Users/nagashimahikaru/amateru/purikura/`
- **CLAUDE.md**: プロジェクトルート（LLM起動指示）
- **DESIGN.md**: プロジェクトルート（UIデザインシステム）
- **戦略書**: `/Users/nagashimahikaru/amateru/strategy/purikura-app-strategy.md`
- **リサーチ原本**: `/Users/nagashimahikaru/amateru/research/`
