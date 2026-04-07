"use client";

import { LUT_PRESETS, type LUTPresetId } from "@/lib/lut";

type Props = {
  selected: LUTPresetId;
  intensity: number;
  onSelect: (id: LUTPresetId) => void;
  onIntensityChange: (v: number) => void;
};

export function LUTPresetSelector({ selected, intensity, onSelect, onIntensityChange }: Props) {
  return (
    <div className="space-y-3">
      {/* プリセット選択 */}
      <div>
        <p className="text-xs font-bold text-neon-pink mb-2 px-1">フィルター</p>
        <div className="scroll-strip flex gap-2">
          {LUT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onSelect(preset.id)}
              className={`flex-shrink-0 rounded-2xl px-3 py-2 flex flex-col items-center gap-0.5 transition-all btn-press ${
                selected === preset.id
                  ? "bg-gradient-to-b from-neon-pink/20 to-neon-purple/20 border-2 border-neon-pink ring-2 ring-neon-pink/30"
                  : "bg-white/60 border-2 border-transparent"
              }`}
            >
              <span className="text-xl">{preset.icon}</span>
              <span className="text-[10px] font-bold text-gray-700">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 強度スライダー */}
      {selected !== "none" && (
        <div className="px-1">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-gray-600 w-14">強さ</span>
            <div className="flex-1 relative h-8 flex items-center">
              <div className="absolute inset-x-0 h-2 rounded-full bg-pink-100" />
              <div
                className="absolute left-0 h-2 rounded-full bg-gradient-to-r from-neon-pink to-neon-purple"
                style={{ width: `${intensity}%` }}
              />
              <input
                type="range"
                min={0}
                max={100}
                value={intensity}
                onChange={(e) => onIntensityChange(Number(e.target.value))}
                className="absolute inset-x-0 w-full h-8 opacity-0 cursor-pointer"
              />
              <div
                className="absolute w-6 h-6 rounded-full bg-gradient-to-b from-white to-pink-50 border-2 border-neon-pink shadow-md pointer-events-none"
                style={{ left: `calc(${intensity}% - 12px)` }}
              />
            </div>
            <span className="text-xs font-bold text-neon-pink w-8 text-right">{intensity}</span>
          </div>
        </div>
      )}
    </div>
  );
}
