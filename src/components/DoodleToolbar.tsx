"use client";

import {
  PEN_COLORS,
  PEN_WIDTHS,
  STAMP_EMOJIS,
  type PenType,
} from "@/lib/doodle-types";

type Props = {
  tool: "pen" | "stamp" | "text" | "select";
  setTool: (t: "pen" | "stamp" | "text" | "select") => void;
  penType: PenType;
  setPenType: (t: PenType) => void;
  penColor: string;
  setPenColor: (c: string) => void;
  penWidth: number;
  setPenWidth: (w: number) => void;
  selectedStamp: string | null;
  setSelectedStamp: (s: string | null) => void;
  textInput: string;
  setTextInput: (t: string) => void;
  textSize: number;
  setTextSize: (s: number) => void;
  textColor: string;
  setTextColor: (c: string) => void;
  textOutline: "none" | "white" | "black";
  setTextOutline: (o: "none" | "white" | "black") => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onPlaceText?: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

const PEN_TYPES: { id: PenType; name: string; icon: string }[] = [
  { id: "normal", name: "ふつう", icon: "✏️" },
  { id: "neon", name: "ネオン", icon: "💡" },
  { id: "edge", name: "フチ", icon: "⭕" },
  { id: "eraser", name: "消しゴム", icon: "🧽" },
];

const TEXT_SIZES = [
  { value: 24, label: "S" },
  { value: 36, label: "M" },
  { value: 52, label: "L" },
];

const TEXT_OUTLINES = [
  { value: "none" as const, label: "なし" },
  { value: "white" as const, label: "白" },
  { value: "black" as const, label: "黒" },
];

export function DoodleToolbar({
  tool,
  setTool,
  penType,
  setPenType,
  penColor,
  setPenColor,
  penWidth,
  setPenWidth,
  selectedStamp,
  setSelectedStamp,
  textInput,
  setTextInput,
  textSize,
  setTextSize,
  textColor,
  setTextColor,
  textOutline,
  setTextOutline,
  onUndo,
  onRedo,
  onClear,
  onPlaceText,
  canUndo,
  canRedo,
}: Props) {
  return (
    <div className="space-y-3">
      {/* メインツール */}
      <div className="flex gap-1.5">
        {(["pen", "stamp", "text"] as const).map((t) => {
          const config = {
            pen: { icon: "🖍", label: "ペン" },
            stamp: { icon: "💖", label: "スタンプ" },
            text: { icon: "🆎", label: "もじ" },
          }[t];
          return (
            <button
              key={t}
              onClick={() => setTool(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                tool === t
                  ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white"
                  : "bg-white/60 text-gray-500"
              }`}
            >
              <span className="mr-1">{config.icon}</span>{config.label}
            </button>
          );
        })}
      </div>

      {/* ペンサブメニュー */}
      {tool === "pen" && (
        <div className="space-y-2">
          {/* ペン種類 */}
          <div>
            <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">ペンの種類</p>
            <div className="flex gap-1.5">
              {PEN_TYPES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPenType(p.id)}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all btn-press ${
                    penType === p.id
                      ? "bg-neon-pink/20 border-2 border-neon-pink"
                      : "bg-white/60 border-2 border-transparent"
                  }`}
                >
                  <div className="text-base">{p.icon}</div>
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* ペン色 */}
          {penType !== "eraser" && (
            <div>
              <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">いろ</p>
              <div className="flex gap-1.5 flex-wrap">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setPenColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-all btn-press ${
                      penColor === c
                        ? "border-neon-pink ring-2 ring-neon-pink/40 scale-110"
                        : "border-white"
                    }`}
                    style={{ backgroundColor: c, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 太さ */}
          <div>
            <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">ふとさ</p>
            <div className="flex gap-1.5">
              {Object.entries(PEN_WIDTHS).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => setPenWidth(value)}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-all btn-press ${
                    penWidth === value
                      ? "bg-neon-pink/20 border-2 border-neon-pink"
                      : "bg-white/60 border-2 border-transparent"
                  }`}
                >
                  <div
                    className="rounded-full bg-gray-700"
                    style={{ width: value, height: value }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* スタンプサブメニュー */}
      {tool === "stamp" && (
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {STAMP_EMOJIS.map((cat) => (
            <div key={cat.category}>
              <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">{cat.category}</p>
              <div className="flex gap-1.5 flex-wrap">
                {cat.emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedStamp(emoji)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all btn-press ${
                      selectedStamp === emoji
                        ? "bg-neon-pink/20 border-2 border-neon-pink scale-105"
                        : "bg-white/60 border-2 border-transparent"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* テキストサブメニュー */}
      {tool === "text" && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="文字を入力"
              className="flex-1 bg-white/80 rounded-xl px-3 py-2 text-sm border-2 border-pink-200 focus:border-neon-pink focus:outline-none"
              maxLength={30}
            />
            <button
              onClick={onPlaceText}
              disabled={!textInput.trim()}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white disabled:opacity-40 btn-press whitespace-nowrap"
            >
              配置 ✓
            </button>
          </div>
          <p className="text-[10px] text-gray-500 px-1">
            👆 配置ボタン or 画像をタップで置く
          </p>
          <div className="flex gap-2">
            <div className="flex-1">
              <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">サイズ</p>
              <div className="flex gap-1">
                {TEXT_SIZES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setTextSize(s.value)}
                    className={`flex-1 py-1 rounded text-xs font-bold transition-all btn-press ${
                      textSize === s.value
                        ? "bg-neon-pink text-white"
                        : "bg-white/60 text-gray-500"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">フチ</p>
              <div className="flex gap-1">
                {TEXT_OUTLINES.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => setTextOutline(o.value)}
                    className={`flex-1 py-1 rounded text-xs font-bold transition-all btn-press ${
                      textOutline === o.value
                        ? "bg-neon-pink text-white"
                        : "bg-white/60 text-gray-500"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold text-neon-pink mb-1 px-1">いろ</p>
            <div className="flex gap-1.5 flex-wrap">
              {PEN_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setTextColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-all btn-press ${
                    textColor === c
                      ? "border-neon-pink ring-2 ring-neon-pink/40 scale-110"
                      : "border-white"
                  }`}
                  style={{ backgroundColor: c, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 操作ボタン */}
      <div className="flex gap-1.5 pt-1">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="flex-1 py-2 rounded-lg text-xs font-bold bg-white/60 disabled:opacity-40 btn-press"
        >
          ↶ 戻る
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="flex-1 py-2 rounded-lg text-xs font-bold bg-white/60 disabled:opacity-40 btn-press"
        >
          ↷ 進む
        </button>
        <button
          onClick={onClear}
          className="flex-1 py-2 rounded-lg text-xs font-bold bg-red-100 text-red-500 btn-press"
        >
          🗑 全消し
        </button>
      </div>
    </div>
  );
}
