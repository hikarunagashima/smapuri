# SCHEMA — スマプリ LLM Wiki 規約

このファイルはwiki全体の**書き方・構造・運用ルール**を定義する。
新しいページを作る前に必ずこれを読む。

> Based on [Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)

## 1. 目的

スマプリ開発で得た知識（調査結果、設計判断、実装ノウハウ、ユーザー要望）を
**LLMが継続的に育てる永続ナレッジベース**として保持する。

- RAGで都度検索するのではなく、LLMが事前に整理・要約・関連付けを済ませる
- 情報の重複、矛盾、欠落をlint（後述）で発見し修正する
- 人間の編集コストをLLMに移譲する

## 2. ディレクトリ構造

```
purikura/wiki/
├── INDEX.md              # 全ページのエントリーポイント
├── SCHEMA.md             # このファイル
├── concepts/             # 概念・ドメイン知識
│   ├── purikura-history.md
│   ├── purikura-essence.md
│   └── target-users.md
├── decisions/            # 設計判断・方針（ADR風）
│   ├── tech-stack.md
│   ├── two-stage-ux.md
│   └── client-side-first.md
├── implementation/       # 実装詳細
│   ├── face-transform.md
│   ├── skin-mask.md
│   ├── makeup-layers.md
│   ├── lut-presets.md
│   └── background-removal.md
├── research/             # リサーチ結果のサマリ（原文は /research/）
│   ├── competitor-analysis.md
│   ├── purikura-features.md
│   └── ai-apis.md
├── operations/           # 運用・デプロイ・ストア申請
│   ├── pwa-install.md
│   ├── cloudflare-tunnel.md
│   └── capacitor-native.md
└── _attic/               # 古くなったページの退避場所（削除しない）
```

## 3. ページのフォーマット

すべてのページは次の構造を守る:

```markdown
# タイトル

> **要約**: 1-2文でこのページの核心を述べる。
> **最終更新**: 2026-MM-DD
> **関連**: [ページA](../path/a.md), [ページB](../path/b.md)

## 概要
...

## 詳細
...

## 決定事項 / 実装 / 教訓
...

## 出典
- [ソース1](url) — 引用元
- `/research/xxx.md` — 原データ
```

### 必須要素
- **冒頭の要約** — スクロールなしで核心がわかる
- **最終更新日** — LLMが毎回確認して陳腐化を検出
- **関連ページへのリンク** — wiki内での相互参照（network effect）
- **出典** — 外部URL または`/research/` 内の原データファイル

## 4. 運用オペレーション

### Ingest（取り込み）
新しいリサーチ結果、ユーザー要望、実装完了があったとき:

1. 該当する既存のwikiページがあるか**必ず先に探す**
2. 既存ページがあれば**更新**（追記 or 書き換え）し、`最終更新`を更新
3. なければ新規作成
4. INDEX.mdに追加 or 既存のリンクを確認
5. 関連する他ページから**相互リンク**を張る

### Query（検索）
ユーザーの質問に答えるときは、まず`INDEX.md`から該当ページを特定し、そこから辿る。

### Lint（健全性チェック）
定期的に以下をチェック（ユーザーが依頼したら実行）:
- 矛盾する記述（例: `decisions/tech-stack.md`と`implementation/xxx.md`で違うことを言っている）
- リンク切れ（参照先ページが存在しない）
- 孤立ページ（どこからもリンクされていない）
- `最終更新`が古すぎて陳腐化している可能性のあるページ
- `INDEX.md`に記載がないページ

## 5. 書き方のルール

### Do
- **1ページ1テーマ** — 複数テーマを混ぜない
- **結論ファースト** — 冒頭に要約、詳細は後ろ
- **具体的** — 数値、ファイルパス、コード例を含める
- **クロスリファレンス** — 関連ページへリンクを張る
- **原データは保存** — `/research/` の生ファイルは残す。wikiはその要約
- **日付は絶対形式** — 「昨日」「先週」禁止。`2026-04-07` のように書く

### Don't
- 相対的な時間表現（「最近」「少し前」）
- 根拠のない主張（必ず出典 or 実装パスを明記）
- 1ページで2000行超える（分割する）
- INDEXに載せない孤立ページ
- 削除ではなく`_attic/`に移動（履歴は残す）

## 6. CLAUDE.mdとの関係

`CLAUDE.md`（リポジトリルート）はLLMへの起動指示。`SCHEMA.md`（このファイル）はwiki固有の運用規約。
両者は補完関係で矛盾してはいけない。

## 7. 初期化タスク

wikiセットアップ時の作業:
1. INDEX.mdを作成
2. 既存の`/research/` `/strategy/`から主要な知識を抽出してwikiページ化
3. 相互リンクを張る
4. CLAUDE.mdに「wiki参照」を追加
