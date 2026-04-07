/**
 * 落書き機能の型定義
 */

export type PenType = "normal" | "neon" | "edge" | "eraser";

export type PenColor = string;

export type LineElement = {
  id: string;
  type: "line";
  penType: PenType;
  color: PenColor;
  width: number;
  points: number[]; // [x1, y1, x2, y2, ...]
};

export type StampElement = {
  id: string;
  type: "stamp";
  emoji: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
};

export type TextElement = {
  id: string;
  type: "text";
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: PenColor;
  outline: "none" | "white" | "black";
  rotation: number;
};

export type DoodleElement = LineElement | StampElement | TextElement;

export type DoodleState = {
  elements: DoodleElement[];
};

// ペンカラー（プリクラ的な色）
export const PEN_COLORS: PenColor[] = [
  "#FF4DA6", // ネオンピンク
  "#FFFFFF", // ホワイト
  "#FFD700", // ゴールド
  "#00E5FF", // シアン
  "#9333EA", // パープル
  "#22C55E", // グリーン
  "#FF6B35", // オレンジ
  "#000000", // ブラック
];

// ペン太さプリセット
export const PEN_WIDTHS = {
  thin: 4,
  medium: 8,
  thick: 16,
};

// スタンプ絵文字（5カテゴリ × 4個 = 20個）
export const STAMP_EMOJIS: { category: string; emojis: string[] }[] = [
  {
    category: "ハート",
    emojis: ["❤️", "💕", "💖", "💗"],
  },
  {
    category: "キラキラ",
    emojis: ["⭐", "✨", "💫", "🌟"],
  },
  {
    category: "リボン・花",
    emojis: ["🎀", "🌸", "🌺", "🌹"],
  },
  {
    category: "アニマル",
    emojis: ["🐱", "🐶", "🐰", "🐻"],
  },
  {
    category: "スイーツ",
    emojis: ["🍰", "🍭", "🍬", "🧁"],
  },
];

export const ALL_STAMPS = STAMP_EMOJIS.flatMap((c) => c.emojis);
