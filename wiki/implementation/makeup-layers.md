# メイクレイヤー — 5種類のデジタルメイク

> **要約**: MediaPipe Face Meshの468点ランドマークを基準に、
> チーク・涙袋・リップ・アイシャドウ・鼻筋ハイライトの5レイヤーをCanvas 2D描画で重ねる。
> プリ機の「自動メイクされた感覚」を再現。
>
> **最終更新**: 2026-04-07
> **関連**: [プリクラの本質](../concepts/purikura-essence.md) / [肌マスク](./skin-mask.md)

## 5つのメイクレイヤー

### 1. チーク（Blush）
- **位置**: 頬骨の高い部分（landmark #234/#454 と #50/#280 の中間）
- **形状**: 楕円グラデーション
- **色**: `rgba(255, 105, 140, 0.35)` → `rgba(255, 130, 160, 0.15)` → 透明
- **ブレンド**: `source-over`
- **強度**: 0-1 (0.35が最大opacity)

### 2. 涙袋（TearBag）
- **位置**: 下まぶたランドマーク群の少し下
- **形状**: パールホワイトの楕円ハイライト
- **色**: `rgba(255, 245, 230, opacity)`
- **ブレンド**: `screen`（明るく）
- **効果**: 目の下の膨らみ感を演出。令和プリクラの核心機能

### 3. リップ（Lip）
- **位置**: `UPPER_LIP` + `LOWER_LIP` ランドマークで囲まれたポリゴン
- **色**: `rgba(255, 130, 150, opacity)`
- **ブレンド**: `multiply`（唇を鮮やかに）
- **グロスハイライト**: 上唇中央に白の楕円を`screen`で乗せる

### 4. アイシャドウ（EyeShadow）
- **位置**: 上まぶたランドマーク群の上に広がるエリア
- **形状**: コーラル/ピンクの放射状グラデーション
- **色**: `rgba(255, 180, 160, opacity)` → `rgba(255, 200, 180, 0)`
- **ブレンド**: `multiply`

### 5. 鼻筋ハイライト（Nose Highlight）
- **位置**: `NOSE_BRIDGE` ラインに沿って
- **形状**: 白半透明のライン
- **色**: `rgba(255, 245, 230, opacity)`
- **ブレンド**: `screen`

## プリセット

[MAKEUP_PRESETS](../../src/lib/face-transform.ts) で定義:

| プリセット | チーク | 涙袋 | リップ | アイシャドウ | 鼻筋 | 元ネタ |
|----------|-------|------|-------|-----------|------|--------|
| なし | 0 | 0 | 0 | 0 | 0 | — |
| ナチュ盛り | 25 | 30 | 25 | 15 | 15 | 汎用 |
| キラちゅる | 45 | 65 | 55 | 50 | 35 | セガNICO MAKE |
| さらパフ | 60 | 50 | 40 | 35 | 25 | フリューBloomit |
| ビビかわ | 70 | 60 | 65 | 60 | 30 | フリューわたウサ |
| 純欲 | 35 | 75 | 50 | 25 | 40 | フリューpiemo |

## ランドマークインデックス

MediaPipe Face Meshの478点から以下を使用:

```ts
// 目の周囲
const LEFT_EYE_OUTLINE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
const RIGHT_EYE_OUTLINE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];

// 眉
const LEFT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
const RIGHT_BROW = [336, 296, 334, 293, 300, 276, 283, 282, 295, 285];

// 唇
const UPPER_LIP = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
const LOWER_LIP = [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61];

// 鼻筋
const NOSE_BRIDGE = [6, 197, 195, 5, 4, 1];
```

## 使い方

```ts
import { applyMakeupOnly, DEFAULT_MAKEUP } from "@/lib/face-transform";

const result = await applyMakeupOnly(imageDataUrl, {
  blush: 50,
  tearBag: 60,
  lip: 40,
  eyeShadow: 30,
  noseHighlight: 25,
});
```

## 実装ファイル

- `src/lib/face-transform.ts`
  - `applyBlush()` / `applyTearBag()` / `applyLip()` / `applyEyeShadow()` / `applyNoseHighlight()`
  - `applyMakeupOnly()` — ランドマーク検出+メイク適用
  - `applyFaceTransform()` — 変形+メイクの一括適用

## 将来の拡張

- アイライン追加（LEFT_EYE_OUTLINEの上部を細い黒ラインで描画）
- まつげ追加（SVGテクスチャを目の上にワープ合成）
- 歯のホワイトニング（口内ランドマークを特定して明るく）
- チークの色バリエーション（ピンク/オレンジ/コーラル）

## 出典

- `/research/purikura-makeup-deep-research.md` — 実機メイク機能の解析
- `/research/purikura-features-replication.md` — 機種別うたい文句マップ
- [MediaPipe Face Mesh canonical model](https://developers.google.com/mediapipe/solutions/vision/face_landmarker)
