# 肌マスク — すべての加工の基盤

> **要約**: MediaPipe Face Meshの468点ランドマークから顔輪郭を塗り、
> 目・眉・唇を黒く穴開けして「肌だけ」のマスクを生成。
> 美白・スムーズ・チーク等すべての加工をこのマスク内に限定する。
>
> **最終更新**: 2026-04-07
> **関連**: [プリクラの本質](../concepts/purikura-essence.md) / [メイクレイヤー](./makeup-layers.md) / [画像調整パイプライン](./adjustment-pipeline.md)

## なぜ必要か

フリューCEDEC2022の公開情報で判明した事実:
- **実機プリクラはすべての加工を肌マスクに限定している**
- 目・唇・髪は加工の対象外
- これが「全体白くなる（バカ殿化）」「目や唇がボケる」問題を防ぐ

スマプリも最初は全体加工だったため、美白を上げるとバカ殿化する問題が発生（2026-04-07）。
肌マスク実装で解消。

## アルゴリズム

1. **顔輪郭を白で塗りつぶす** — `FACE_OVAL`の36点でポリゴン
2. **目を黒く穴開け** — `LEFT_EYE_OUTLINE` / `RIGHT_EYE_OUTLINE`を内側に
3. **眉を黒く穴開け** — `LEFT_BROW` / `RIGHT_BROW`
4. **唇を黒く穴開け** — `LIPS`（上唇外周→下唇外周）
5. **エッジをぼかす** — 縮小→拡大で自然な境界

穴開けは中心から`padding`分外側に拡張して、エッジが確実にマスクに含まれないようにする。
- 目: 画像幅の1.2%
- 眉: 1.5%
- 唇: 0.8%

## 使い方

```ts
import { detectFaceLandmarks } from "@/lib/face-transform";
import { buildSkinMask } from "@/lib/skin-mask";

// 1. 顔ランドマーク取得（1回だけ、キャッシュ）
const { landmarks } = await detectFaceLandmarks(imageUrl, 2048);

// 2. マスク生成
const skinMask = buildSkinMask(landmarks[0], 2048);

// 3. 加工関数に渡す
applyAdjustments(ctx, 2048, 2048, values, skinMask);
//                                        ↑ このマスクがあれば肌限定に
```

## マスク適用のパターン

### パターンA: ピクセル単位ブレンド
```ts
for (let i = 0; i < data.length; i += 4) {
  const skinAmount = maskData[i] / 255; // 0-1
  if (skinAmount < 0.05) continue;

  // 肌の強さに応じて加工強度を調整
  const effect = computeEffect(data[i], data[i+1], data[i+2], intensity * skinAmount);
  data[i] = lerp(data[i], effect[0], skinAmount);
  // ...
}
```

### パターンB: `ctx.clip()` による領域制限
```ts
ctx.save();
ctx.drawImage(maskCanvas, 0, 0); // マスクをクリップパスに
ctx.clip();
// ここでの描画は肌の範囲内だけに
ctx.restore();
```

スマプリはパターンA（ピクセル単位）を使用。エッジがソフトに混ざり自然。

## 使用箇所

- `adjustments.ts` — 美白（HSL）、スムーズ（高周波分離）
- `highpass-smooth.ts` — 肌だけを高周波分離でなめらかに
- 将来: アイシャドウ等のメイクも肌マスクで補正可能

## 実装ファイル

- `src/lib/skin-mask.ts` — `buildSkinMask()`、HSL変換、肌限定美白・スムーズ
- `src/lib/face-transform.ts` — `detectFaceLandmarks()`

## 注意点

- **マスクは1回だけ生成してキャッシュ**（EditViewの`skinMaskRef`）
- **顔が検出できなかった場合のフォールバック**: マスクなしで全体加工
- **複数人の顔**: 現状は最初の顔のみ対応。将来的には全員分生成して合成

## 出典

- `/research/purikura-precision-research.md` — フリューCEDEC2022の公開情報
- [MediaPipe Face Mesh canonical model](https://developers.google.com/mediapipe/solutions/vision/face_landmarker)
