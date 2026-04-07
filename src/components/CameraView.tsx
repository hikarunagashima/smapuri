"use client";

import { useEffect, useState } from "react";
import { BACKGROUNDS, type BackgroundType } from "@/lib/background-removal";

type Props = {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  state: string;
  facingMode: "user" | "environment";
  errorMessage: string;
  mode: "client" | "api";
  bgType: BackgroundType;
  bgEnabled: boolean;
  onModeChange: (mode: "client" | "api") => void;
  onBgTypeChange: (bg: BackgroundType) => void;
  onBgEnabledChange: (enabled: boolean) => void;
  onStart: () => void;
  onFlip: () => void;
  onCapture: () => void;
};

export function CameraView({
  videoRef,
  state,
  facingMode,
  errorMessage,
  mode,
  bgType,
  bgEnabled,
  onModeChange,
  onBgTypeChange,
  onBgEnabledChange,
  onStart,
  onFlip,
  onCapture,
}: Props) {
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (state === "idle") {
      onStart();
    }
  }, [state, onStart]);

  const handleCapture = () => {
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 500);
    onCapture();
  };

  if (state === "denied" || state === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 text-center">
        <div className="text-6xl mb-6">📷</div>
        <p className="text-lg text-gray-700 mb-4">{errorMessage}</p>
        <button
          onClick={onStart}
          className="bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white rounded-full px-8 py-3 text-base font-semibold shadow-lg shadow-pink-300/50 btn-press"
        >
          もう一度試す
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-[100dvh] bg-black flex items-center justify-center overflow-hidden">
      {/* Camera preview */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
        style={{ minHeight: "100dvh" }}
      />

      {/* Flash overlay */}
      {showFlash && (
        <div className="absolute inset-0 bg-white animate-flash pointer-events-none z-20" />
      )}

      {/* Top controls */}
      <div className="absolute top-0 left-0 right-0 safe-top flex justify-between items-start p-4 z-10">
        {/* App title + mode toggle */}
        <div className="flex items-center gap-2">
          <div className="bg-white/50 backdrop-blur-xl rounded-full px-4 py-2">
            <span className="text-pink-500 font-bold text-sm">スマプリ</span>
          </div>
          <button
            onClick={() => onModeChange(mode === "client" ? "api" : "client")}
            className="bg-white/50 backdrop-blur-xl rounded-full px-3 py-2 text-[10px] font-medium btn-press"
          >
            {mode === "client" ? "フィルター" : "AI生成"}
          </button>
        </div>

        {/* Flip camera button */}
        <button
          onClick={onFlip}
          className="bg-white/50 backdrop-blur-xl rounded-full w-12 h-12 flex items-center justify-center btn-press"
          aria-label="カメラ切替"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-700">
            <path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
            <path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" />
            <polyline points="16 3 18 5 16 7" />
            <polyline points="8 21 6 19 8 17" />
          </svg>
        </button>
      </div>

      {/* Background selector */}
      {state === "active" && (
        <div className="absolute bottom-24 left-0 right-0 flex justify-center z-10 px-4">
          <div className="bg-black/40 backdrop-blur-md rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <button
              onClick={() => onBgEnabledChange(!bgEnabled)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                bgEnabled ? "bg-pink-400 text-white" : "bg-white/20 text-white/70"
              }`}
            >
              背景
            </button>
            {bgEnabled && BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                onClick={() => onBgTypeChange(bg.id)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                  bgType === bg.id ? "ring-2 ring-pink-400 scale-110" : "opacity-70"
                }`}
              >
                {bg.icon}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 safe-bottom flex justify-center pb-8 z-10">
        {state === "active" ? (
          <button
            onClick={handleCapture}
            className="relative w-[72px] h-[72px] rounded-full border-4 border-white shadow-xl shadow-pink-300/50 btn-press"
            aria-label="撮影"
          >
            <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-pink-400 to-fuchsia-400" />
          </button>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full border-4 border-white/50 border-t-white animate-spin" />
            <span className="text-white/80 text-sm">カメラ起動中...</span>
          </div>
        )}
      </div>
    </div>
  );
}
