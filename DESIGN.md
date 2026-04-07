# Design System — スマプリ (SmaPuri)

## 1. Visual Theme & Atmosphere

実機プリクラのブース内UIをスマホに再現する。中学生〜高校生が「かわいい！」と感じるY2K×ゆめかわ×韓国プリのハイブリッドテイスト。プリクラ機の操作画面を触っている感覚 — 丸いボタン、キラキラのエフェクト、ネオンカラーのアクセント、ぷくぷくした立体感。

**Key Characteristics:**
- プリクラ機のモニター画面を模したUI（角丸ウィンドウ、グラデーション背景）
- ぷくぷく立体ボタン（グラデ+シャドウ+ハイライト）
- キラキラ✨アクセント（星・ハート・リボンがUIに散りばめ）
- パステル×ネオンの対比（ベースはパステル、アクセントはネオンピンク/パープル）
- 丸文字風のかわいいフォント感
- 全画面モバイルファースト（100dvh）

## 2. Color Palette & Roles

### Primary
- **ネオンピンク** (`#FF4DA6`): メインアクション、シャッターボタン、重要ボタン
- **ソフトピンク** (`#FFB8D4`): セカンダリ、ボタン背景、選択状態
- **クリームホワイト** (`#FFF8FA`): メイン背景

### Secondary
- **ネオンパープル** (`#C77DFF`): アクセント、グラデーションの終点
- **ベビーブルー** (`#B8E0FF`): サブアクセント、背景バリエーション
- **ミントグリーン** (`#A8E6CF`): 成功状態、完了表示
- **レモンイエロー** (`#FFF3B0`): 警告、注目ポイント

### Text
- **チャコール** (`#2D2D2D`): プライマリテキスト
- **グレー** (`#888888`): セカンダリテキスト
- **ホワイト** (`#FFFFFF`): ダーク背景上のテキスト

### Surface Effects
- **グラスホワイト** (`rgba(255, 255, 255, 0.75)`): グラスモーフィズムパネル
- **ネオングロウ** (`rgba(255, 77, 166, 0.35)`): ボタンのグロウシャドウ
- **パープルグロウ** (`rgba(199, 125, 255, 0.25)`): セカンダリグロウ
- **メイングラデーション**: `linear-gradient(135deg, #FF4DA6, #C77DFF)` — ピンク→パープル
- **背景グラデーション**: `linear-gradient(180deg, #FFF8FA, #FFE8F0)` — クリーム→ペールピンク

## 3. Typography Rules

### Japanese Font Stack
```css
font-family: "Rounded Mplus 1c", "Hiragino Maru Gothic ProN", "Kosugi Maru",
             "Hiragino Kaku Gothic ProN", "Noto Sans JP", system-ui, sans-serif;
```
**丸ゴシック優先** — プリクラ・中学生文化の定番。角ゴシックは硬すぎる。

Google Fontsから`Rounded Mplus 1c`を読み込む（weight: 400, 700）。

### Japanese Typography Rules
- **行間**: 1.7〜1.8（日本語は欧文より広めに）
- **字間**: 0〜0.05em（日本語はほぼ等幅）
- **禁則処理**: `word-break: keep-all; overflow-wrap: break-word;`
- **句読点**: 行頭禁止（CSS `hanging-punctuation: first last;`）

### Hierarchy

| Role | Size | Weight | Usage |
|------|------|--------|-------|
| App Logo | 24px | 700 | 「スマプリ」ロゴ |
| Section Title | 18px | 700 | 画面タイトル |
| Button Label | 15px | 700 | ボタンテキスト |
| Body | 14px | 400 | 説明テキスト |
| Caption | 12px | 400 | ヒント、ラベル |
| Badge | 11px | 700 | ステータスタグ |

## 4. Component Styling

### Puffy Button（ぷくぷくボタン — プリクラ機UIの定番）
```
背景: linear-gradient(180deg, #FF6EB4, #FF4DA6)
テキスト: 白、15px、太字
border-radius: 9999px
padding: 14px 32px
box-shadow:
  0 4px 0 #D4408A,          /* 底面の立体感 */
  0 6px 16px rgba(255,77,166,0.3)  /* グロウ */
border-top: 2px solid rgba(255,255,255,0.4) /* 上部ハイライト */
active: translateY(2px), shadow消える
```

### Glass Panel（フローティングUI）
```
background: rgba(255, 255, 255, 0.75)
backdrop-filter: blur(20px)
border-radius: 24px
border: 1px solid rgba(255, 255, 255, 0.5)
box-shadow: 0 4px 20px rgba(255, 77, 166, 0.1)
```

### Template Selector Chip（フレーム・デコ選択）
```
未選択: bg-white/60, border-transparent, rounded-2xl
選択中: bg-gradient-to-b from-pink-100 to-purple-50,
        border-2 border-pink-400,
        ring-2 ring-pink-300/40,
        scale-105
サイズ: 64x64px (タッチ最適)
```

### Slider Control（調整スライダー）
```
トラック: h-2, rounded-full, bg-pink-100
つまみ: w-6 h-6, rounded-full, bg-gradient-to-b from-white to-pink-50
        border-2 border-pink-400
        box-shadow: 0 2px 8px rgba(255,77,166,0.3)
アクティブ範囲: bg-gradient-to-r from-pink-400 to-purple-400
ラベル: 上部に現在値をバブル表示
```

### Camera Shutter（シャッターボタン）
```
外枠: 80x80px, rounded-full, border-4 border-white
       box-shadow: 0 0 20px rgba(255,77,166,0.4)
内部: 64x64px, rounded-full
       bg-gradient-to-br from-pink-400 via-pink-500 to-purple-500
       border-top: 3px solid rgba(255,255,255,0.5)
タップ: scale(0.9) → flash → scale(1)
```

## 5. Layout Principles

### Mobile-Only
- 一切のデスクトップ対応なし。375px幅基準
- `min-h-[100dvh]` でフルスクリーン
- `viewport-fit: cover` + safe-area padding

### Spacing
- Base unit: 4px
- コンポーネント間: 12-16px
- セクション間: 20-24px
- 画面端パディング: 16px

### 画面構成パターン
```
[ヘッダー（薄いグラス）]     ← 固定
[メインコンテンツ]           ← flex-1
[操作パネル（グラス）]       ← 固定、safe-bottom
```

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| L0 | Flat | 背景グラデーション |
| L1 | `shadow-md` + pink tint | カード、パネル |
| L2 | `shadow-lg` + `backdrop-blur-xl` | フローティングコントロール |
| L3 | ぷくぷくshadow（底面+グロウ） | プライマリボタン |
| L4 | `shadow-xl` + ネオングロウ | シャッターボタン |

## 7. Do's and Don'ts

### Do
- ぷくぷくした立体感のあるボタン（プリクラ機風）
- パステル×ネオンの配色
- 丸ゴシックフォント
- 絵文字をUIアイコンとして活用（中学生に馴染み深い）
- アニメーション多用（スプリング系、バウンス）
- 画面遷移はスライド/フェード
- 星・ハート・キラキラをデコレーション要素に

### Don't
- シャープな角（rounded-none, rounded-sm）
- モノトーン・ビジネス的な配色
- 明朝体・ゴシック体（角ばったフォント）
- 静的で地味なUI
- 英語主体のUI（全て日本語・ひらがな多め）
- 小さすぎるタッチターゲット（44px未満）
- スクロールが必要なメイン画面

## 8. Responsive Behavior

### Portrait-Only
- `orientation: "portrait"` in PWA manifest
- 横向きは非対応（画面回転しない）

### Safe Areas
```css
padding-top: env(safe-area-inset-top);
padding-bottom: env(safe-area-inset-bottom);
```

## 9. Agent Quick Reference

### Essential Values
```
--bg: #FFF8FA
--primary: #FF4DA6
--primary-dark: #D4408A
--secondary: #C77DFF
--accent-blue: #B8E0FF
--accent-mint: #A8E6CF
--text: #2D2D2D
--text-muted: #888888
--glass: rgba(255,255,255,0.75)
--glow-pink: rgba(255,77,166,0.35)
--glow-purple: rgba(199,125,255,0.25)
--radius-button: 9999px
--radius-card: 24px
--radius-chip: 16px
--shadow-puffy: 0 4px 0 #D4408A, 0 6px 16px rgba(255,77,166,0.3)
--font: "Rounded Mplus 1c", "Hiragino Maru Gothic ProN", system-ui
```

### Animation
- Duration: 200-400ms
- Easing: `cubic-bezier(0.34, 1.56, 0.64, 1)` (bouncy spring)
- ボタンタップ: `scale(0.92)` → spring back
- 画面遷移: slideUp 300ms
- キラキラ: rotate + pulse infinite
