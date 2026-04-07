# スマプリ — プロジェクト起動指示

## 🎯 プロジェクト概要

スマホでプリクラ撮り放題の PWA。
詳細は [wiki/INDEX.md](./wiki/INDEX.md) を参照。

## 🧠 二重記憶システム

このプロジェクトは **Wiki**（Karpathy式）と **Ghost**（脳着想メモリ）を並行運用する。

### 📚 Wiki — 大脳皮質（cortex）
**場所**: `purikura/wiki/`
**性質**: 構造化、明示的、決定論的

構造化されたmarkdownナレッジベース。調査結果、設計判断、実装詳細を
LLM が継続的に整理・要約する。

**使うとき**:
- 概念や決定事項を調べる
- 実装の根拠を確認する
- 新しい情報を既存知識に統合する

**エントリーポイント**:
1. [wiki/INDEX.md](./wiki/INDEX.md) — 全ページの目次
2. [wiki/SCHEMA.md](./wiki/SCHEMA.md) — 書き方の規約

### 👻 Ghost — 海馬+辺縁系（hippocampus + limbic）
**場所**: `/Users/nagashimahikaru/amateru/.ghost/`
**性質**: エピソード的、感情的、連想的、確率的

会話の全ターンを保存し、睡眠中に固定化。情動タグ・連想リンク・
予測誤差で記憶を重み付け。忘却と再固定化を再現。

**使うとき**:
- 会話の流れや気分を思い出す
- 弱い連想から意外な気づきを得る
- ユーザーの好み・ちょっとした嫌がり等のエピソードを覚えておく

**エントリーポイント（スキル経由）**:
- `/dive` — 記憶システムに接続、最近の記憶を想起
- `/surface` — 切断前に記憶を書き出す
- `/sleep` — 夢 → リプレイ → 統合 → 解釈
- `/delusion` — 完全記憶モード（忘却なし精密検索）

## 📋 Wiki vs Ghost の使い分け

| 何を覚えたい？ | 行き先 |
|---|---|
| プリクラの技術仕様、実装アルゴリズム | Wiki |
| BeautyPlusの料金、各社のうたい文句 | Wiki |
| 設計判断（なぜクライアントサイド優先か） | Wiki |
| 「ぼかし度も調整したい」というユーザー要望 | Ghost（エピソード）+ Wiki（Decisions にも記録） |
| バカ殿化したときの嫌そうな反応 | Ghost（情動タグ: frustration） |
| 「スマプリ」という名前の由来・命名の文脈 | Ghost |
| 実装のコード規約 | Wiki |
| セッション間の気分・ペース・好みの変化 | Ghost |

**原則**:
- **事実・構造・再利用可能な知識** → Wiki
- **経験・情動・流れ・曖昧な感覚** → Ghost
- **両方に関わるもの** → 両方に書く（例: 「肌マスク実装の決定」は Wiki の decisions に、「ユーザーがバカ殿化に激怒したこと」は Ghost に）

## 🔄 運用フロー

### セッション開始時
1. Wiki の [INDEX.md](./wiki/INDEX.md) をざっと確認（該当タスクに関連するページに目を通す）
2. 必要なら `/dive` で Ghost の記憶を想起

### セッション中
- 新しい発見 → Wiki に追記（正確な情報・構造的に整理）
- ユーザーの反応・嫌がり・好み → Ghost に保存（情動タグ付き）
- 設計判断 → Wiki の `decisions/` に記録

### セッション終了時
- 重要な進展があれば Wiki の関連ページを更新
- 会話の流れは Ghost の `/sleep` で自動固定化（auto-consolidate hook）

## 🎨 デザインシステム

[DESIGN.md](./DESIGN.md) を参照。プリクラ機のモニターUIを模した、
ぷくぷくボタン・丸ゴシック・ネオンピンクの世界観。

## 🚀 起動

```bash
bash /Users/nagashimahikaru/amateru/purikura/dev.sh
# or via Claude Preview
preview_start("purikura-dev")
```

- Port: 3001 (webpack mode)
- HTTPS: Cloudflare Tunnel経由
- Node: v22（nvm経由）

## ⚠️ 禁則事項

- Turbopack は使わない（`--webpack`フラグ必須）
- Node 18 では起動しない
- カメラテストには HTTPS 必須
