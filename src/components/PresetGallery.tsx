"use client";

import { useState, useEffect, useRef } from "react";
import { applyMakeupOnly, MAKEUP_PRESETS, type MakeupPresetId, type MakeupValues } from "@/lib/face-transform";

type Props = {
  baseImage: string;
  onSelect: (preset: MakeupPresetId, values: MakeupValues, previewUrl: string) => void;
  onRetake: () => void;
};

type PreviewState = {
  id: MakeupPresetId;
  name: string;
  icon: string;
  description: string;
  values: MakeupValues;
  url: string | null;
  loading: boolean;
};

const PRESET_DESCRIPTIONS: Record<MakeupPresetId, string> = {
  none: "加工なし",
  natural: "ふんわり自然",
  kirachuru: "キラキラ×うるうる目元",
  sarapuf: "透明感と頬のチーク",
  vivikawa: "はっきり盛り×リップ",
  junyoku: "儚げ涙袋×ぷるんリップ",
};

export function PresetGallery({ baseImage, onSelect, onRetake }: Props) {
  const [previews, setPreviews] = useState<PreviewState[]>(() =>
    MAKEUP_PRESETS.map((p) => ({
      id: p.id,
      name: p.name,
      icon: p.icon,
      description: PRESET_DESCRIPTIONS[p.id] || "",
      values: p.values,
      url: p.id === "none" ? baseImage : null,
      loading: p.id !== "none",
    }))
  );
  const [selectingId, setSelectingId] = useState<MakeupPresetId | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    (async () => {
      for (let i = 0; i < MAKEUP_PRESETS.length; i++) {
        const preset = MAKEUP_PRESETS[i];
        if (preset.id === "none") continue;
        if (cancelledRef.current) return;

        try {
          const url = await applyMakeupOnly(baseImage, preset.values);
          if (cancelledRef.current) return;
          setPreviews((prev) =>
            prev.map((p) => (p.id === preset.id ? { ...p, url, loading: false } : p))
          );
        } catch {
          setPreviews((prev) =>
            prev.map((p) => (p.id === preset.id ? { ...p, loading: false } : p))
          );
        }
      }
    })();

    return () => {
      cancelledRef.current = true;
    };
  }, [baseImage]);

  const handleSelect = (preview: PreviewState) => {
    if (!preview.url) return;
    setSelectingId(preview.id);
    setTimeout(() => {
      onSelect(preview.id, preview.values, preview.url!);
    }, 300);
  };

  const loadingCount = previews.filter((p) => p.loading).length;

  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* Top bar — 固定 */}
      <div className="sticky top-0 z-20 glass-panel rounded-none safe-top px-4 py-3 flex items-center justify-between shadow-lg shadow-neon-pink/10">
        <button onClick={onRetake} className="btn-puffy-secondary text-xs px-3 py-1.5">
          もう一回 ↩
        </button>
        <div className="flex flex-col items-center">
          <span className="text-neon-pink font-bold text-sm">✨ スマプリ ✨</span>
          <span className="text-[10px] text-gray-500">どの盛り方にする？💖</span>
        </div>
        <div className="w-20" />
      </div>

      {/* ローディングバー */}
      {loadingCount > 0 && (
        <div className="px-4 py-1.5 bg-neon-pink/10">
          <p className="text-[10px] text-center text-neon-pink font-bold">
            メイク準備中... {previews.length - loadingCount}/{previews.length} ✨
          </p>
        </div>
      )}

      {/* 縦スクロールで大きなカード */}
      <div className="flex-1 px-4 pb-6 pt-3 safe-bottom overflow-y-auto space-y-4">
        {previews.map((preview) => {
          const isSelecting = selectingId === preview.id;
          return (
            <button
              key={preview.id}
              onClick={() => handleSelect(preview)}
              disabled={!preview.url}
              className={`w-full relative rounded-3xl overflow-hidden transition-all duration-300 btn-press ${
                isSelecting
                  ? "ring-4 ring-neon-pink scale-[0.96] shadow-2xl shadow-neon-pink/50"
                  : "ring-2 ring-white shadow-lg shadow-pink-200/40"
              } ${!preview.url ? "opacity-60" : ""}`}
              style={{ aspectRatio: "1 / 1" }}
            >
              {/* 画像 */}
              {preview.url ? (
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-pink-50 to-purple-50 flex flex-col items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full border-4 border-pink-200 border-t-neon-pink animate-spin" />
                  <span className="text-xs text-gray-400">準備中...</span>
                </div>
              )}

              {/* トップ: プリセット名バッジ */}
              <div className="absolute top-3 left-3">
                <div className="bg-white/80 backdrop-blur-md rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-lg">
                  <span className="text-lg">{preview.icon}</span>
                  <span className="text-sm font-bold text-neon-pink">{preview.name}</span>
                </div>
              </div>

              {/* 右上: おすすめマーク（プリクラ盛り風のものだけ） */}
              {preview.id === "kirachuru" && (
                <div className="absolute top-3 right-3">
                  <div className="bg-gradient-to-r from-yellow-400 to-pink-400 rounded-full px-2.5 py-1 shadow-lg">
                    <span className="text-[10px] font-bold text-white">⭐ 人気</span>
                  </div>
                </div>
              )}

              {/* 下部: 説明 + 選択インジケーター */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent pt-8 pb-3 px-4">
                <p className="text-sm font-bold text-white text-center drop-shadow-lg">
                  {preview.description}
                </p>
                {preview.url && !isSelecting && (
                  <p className="text-[10px] text-white/80 text-center mt-1">
                    タップで選ぶ 👆
                  </p>
                )}
              </div>

              {/* 選択中のオーバーレイ */}
              {isSelecting && (
                <div className="absolute inset-0 bg-neon-pink/30 backdrop-blur-sm flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-2xl animate-bounce-in">
                    <span className="text-neon-pink text-3xl">✓</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}

        {/* 底部のヒント */}
        <p className="text-center text-[10px] text-gray-400 pt-2">
          スクロールして全部見てみて 📜
        </p>
      </div>
    </div>
  );
}
