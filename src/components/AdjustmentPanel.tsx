"use client";

import { useState } from "react";
import {
  ADJUSTMENT_ITEMS,
  PRESETS,
  DEFAULT_VALUES,
  type AdjustmentValues,
  type PresetId,
} from "@/lib/adjustments";
import { DEFAULT_MAKEUP, MAKEUP_PRESETS, type MakeupValues, type MakeupPresetId } from "@/lib/face-transform";

type Props = {
  values: AdjustmentValues;
  onChange: (values: AdjustmentValues) => void;
  makeup: MakeupValues;
  onMakeupChange: (m: MakeupValues) => void;
};

const MAKEUP_ITEMS: { key: keyof MakeupValues; name: string; icon: string }[] = [
  { key: "blush", name: "チーク", icon: "🌸" },
  { key: "tearBag", name: "涙袋", icon: "👁️" },
  { key: "lip", name: "リップ", icon: "💋" },
  { key: "eyeShadow", name: "アイシャドウ", icon: "👁️‍🗨️" },
  { key: "noseHighlight", name: "鼻ハイライト", icon: "✨" },
];

function Slider({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="text-lg w-7 text-center">{icon}</span>
      <span className="text-xs font-bold text-gray-600 w-16 shrink-0">{label}</span>
      <div className="flex-1 relative h-8 flex items-center">
        <div className="absolute inset-x-0 h-2 rounded-full bg-pink-100" />
        <div
          className="absolute left-0 h-2 rounded-full bg-gradient-to-r from-neon-pink to-neon-purple"
          style={{ width: `${value}%` }}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-x-0 w-full h-8 opacity-0 cursor-pointer"
        />
        <div
          className="absolute w-6 h-6 rounded-full bg-gradient-to-b from-white to-pink-50 border-2 border-neon-pink shadow-md pointer-events-none"
          style={{ left: `calc(${value}% - 12px)` }}
        />
      </div>
      <span className="text-xs font-bold text-neon-pink w-8 text-right">{value}</span>
    </div>
  );
}

export function AdjustmentPanel({ values, onChange, makeup, onMakeupChange }: Props) {
  const [activePreset, setActivePreset] = useState<PresetId | null>(null);
  const [section, setSection] = useState<"filter" | "makeup">("filter");

  const handlePreset = (presetId: PresetId) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (preset) {
      onChange(preset.values);
      setActivePreset(presetId);
    }
  };

  const handleReset = () => {
    onChange(DEFAULT_VALUES);
    onMakeupChange(DEFAULT_MAKEUP);
    setActivePreset(null);
  };

  const handleSliderChange = (key: keyof AdjustmentValues, value: number) => {
    onChange({ ...values, [key]: value });
    setActivePreset(null);
  };

  const handleMakeupChange = (key: keyof MakeupValues, value: number) => {
    onMakeupChange({ ...makeup, [key]: value });
  };

  return (
    <div className="space-y-3">
      {/* Section toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setSection("filter")}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            section === "filter"
              ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white"
              : "bg-white/50 text-gray-400"
          }`}
        >
          🎨 フィルター
        </button>
        <button
          onClick={() => setSection("makeup")}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            section === "makeup"
              ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white"
              : "bg-white/50 text-gray-400"
          }`}
        >
          💄 メイク
        </button>
      </div>

      {section === "filter" ? (
        <>
          {/* Presets */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-xs font-bold text-neon-pink">プリセット</p>
              <button onClick={handleReset} className="text-[10px] text-gray-400 underline">
                リセット
              </button>
            </div>
            <div className="scroll-strip flex gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handlePreset(preset.id)}
                  className={`flex-shrink-0 rounded-2xl px-4 py-2 flex items-center gap-1.5 transition-all btn-press text-sm ${
                    activePreset === preset.id
                      ? "bg-gradient-to-r from-neon-pink/20 to-neon-purple/20 border-2 border-neon-pink ring-2 ring-neon-pink/30 font-bold"
                      : "bg-white/60 border-2 border-transparent"
                  }`}
                >
                  <span>{preset.icon}</span>
                  <span className="text-xs">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="px-1">
            <p className="text-xs font-bold text-neon-pink mb-1">こまかく調整</p>
            {ADJUSTMENT_ITEMS.map((item) => (
              <Slider
                key={item.key}
                label={item.name}
                icon={item.icon}
                value={values[item.key]}
                onChange={(v) => handleSliderChange(item.key, v)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {/* メイクプリセット */}
          <div>
            <p className="text-xs font-bold text-neon-pink mb-2 px-1">メイクプリセット</p>
            <div className="scroll-strip flex gap-2">
              {MAKEUP_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onMakeupChange(preset.values)}
                  className="flex-shrink-0 rounded-2xl px-3 py-2 flex flex-col items-center gap-0.5 transition-all btn-press bg-white/60 border-2 border-transparent hover:border-neon-pink/30"
                >
                  <span className="text-xl">{preset.icon}</span>
                  <span className="text-[10px] font-bold text-gray-700">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 手動スライダー */}
          <div className="px-1">
            <p className="text-xs font-bold text-neon-pink mb-1">こまかく調整</p>
            {MAKEUP_ITEMS.map((item) => (
              <Slider
                key={item.key}
                label={item.name}
                icon={item.icon}
                value={makeup[item.key]}
                onChange={(v) => handleMakeupChange(item.key, v)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
