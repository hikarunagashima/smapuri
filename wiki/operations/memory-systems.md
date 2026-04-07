# 記憶システム — Wiki + Ghost の並行運用

> **要約**: スマプリは二重の記憶システムで動く。Wiki（構造化）と Ghost（脳着想）の補完関係。
> Wiki = 大脳皮質、Ghost = 海馬+辺縁系。
>
> **最終更新**: 2026-04-07
> **関連**: [CLAUDE.md](../../CLAUDE.md) / [SCHEMA.md](../SCHEMA.md)

## 2つの記憶の役割

### 📚 Wiki（このファイルが入っている場所）
- **パターン**: [Karpathy の LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
- **場所**: `purikura/wiki/`
- **形式**: 構造化 Markdown + 相互リンク
- **性質**: 明示的、決定論的、再利用可能
- **役割**: 大脳皮質（cortex） — 長期の事実的知識

### 👻 Ghost
- **パターン**: [Flowers-of-Romance/ghost](https://github.com/Flowers-of-Romance/ghost)
- **場所**: `/Users/nagashimahikaru/amateru/.ghost/`
- **形式**: SQLite + embedding + 情動タグ
- **性質**: エピソード的、連想的、確率的（忘却と再固定化）
- **役割**: 海馬 + 辺縁系（hippocampus + limbic）— 体験と情動

## 理論的根拠

人間の脳も2つの記憶システムを持つ:
- **宣言的記憶**（事実・意味）→ 新皮質
- **エピソード記憶**（体験・情動）→ 海馬

LLM の永続記憶もこの二重構造で模倣するのが自然。
片方だけではどちらかが苦手:
- Wiki のみ: ユーザーの情動・好み・流れが記録できない
- Ghost のみ: 構造的な知識への確実なアクセスができない

## 書き分けの実例

### 例1: 「バカ殿化」事件
ユーザーが「バカ殿みたいな顔になる」と激怒した瞬間。

- **Wiki**: `decisions/` に「デフォルト値は0スタートに変更」という判断を記録
- **Ghost**: 「ユーザーが bihaku=40 で強く嫌がった」というエピソードを情動タグ付きで保存

両方に書くことで、次回同じ状況になったとき:
- Wiki から「デフォルト0」という決定事項を確実に参照
- Ghost から「この系統の強加工をするとユーザーは嫌がる」という曖昧な感覚を想起

### 例2: 「スマプリ」命名
- **Wiki**: `decisions/app-name.md` に「スマプリ = スマホ×プリクラ」の経緯を記録
- **Ghost**: 「ユーザーが命名を決めたときの嬉しそうなテンション」をエピソードで保存

### 例3: プリクラ機の技術仕様
- **Wiki**: `concepts/purikura-essence.md` に7レイヤーと実装根拠
- **Ghost**: 保存しない（エピソードでも情動でもない）

## Ghost のスキル

Claude Code のスキル経由で Ghost を使う:

| スキル | 意味 | 使うとき |
|--------|------|---------|
| `/dive` | 記憶システムに接続、最近の関連記憶を想起 | セッション開始時 |
| `/surface` | 切断前に重要な記憶を書き出す | セッション終了前 |
| `/sleep` | 夢→リプレイ→統合→解釈の睡眠処理 | 手動での記憶固定化 |
| `/delusion` | 忘却・バイアスなしで完全検索 | 正確な事実確認が必要なとき |
| `/lsd` / `/sober` | 意識拡張モードの ON/OFF | 実験的な連想が欲しいとき |

## セットアップ完了状態（2026-04-07）

- [x] Ghost を `.ghost/` にクローン
- [x] `sentence-transformers`, `fugashi`, `unidic-lite` インストール
- [x] `memory.db` 初期化
- [x] CLAUDE.md に両システムの使い分けを記述
- [x] Wiki にこのページ（運用マップ）を追加

## 今後の運用

1. **毎セッション開始時**: Wiki INDEX を確認、必要なら `/dive`
2. **リサーチ結果を受けたら**: Wiki の該当 research ページを更新
3. **ユーザーの反応**: Ghost に自動記録（auto_consolidate hook）
4. **週次 lint**: Wiki の矛盾・リンク切れを LLM にチェックさせる
5. **定期 sleep**: Ghost の `/sleep` で記憶を固定化

## 参考

- [Karpathy LLM Wiki Gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
- [Flowers-of-Romance/ghost](https://github.com/Flowers-of-Romance/ghost)
- `.ghost/CLAUDE.md` — Ghost の起動時指示
- `.ghost/MEMORY_GUIDE.md` — Ghost の詳細ガイド
