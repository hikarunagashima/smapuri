"use client";

import { useEffect, useState } from "react";

type Props = {
  onStart: () => void;
};

export function StartView({ onStart }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex flex-col min-h-[100dvh] relative overflow-hidden">
      {/* 背景キラキラ装飾 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-sparkle-pulse"
            style={{
              top: `${(i * 37) % 100}%`,
              left: `${(i * 53) % 100}%`,
              animationDelay: `${i * 0.2}s`,
              fontSize: `${16 + (i % 3) * 8}px`,
            }}
          >
            {["✨", "💖", "⭐", "🌸"][i % 4]}
          </div>
        ))}
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
        {/* ロゴアイコン */}
        <div
          className={`mb-6 transition-all duration-700 ${
            mounted ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          <div className="w-32 h-32 rounded-[32px] shadow-2xl shadow-neon-pink/40 overflow-hidden bg-gradient-to-br from-pink-400 via-pink-500 to-purple-500 flex items-center justify-center relative">
            {/* 大きな星 */}
            <svg viewBox="0 0 100 100" className="w-20 h-20" fill="white">
              <path d="M 50 10 L 60 38 L 90 42 L 66 60 L 74 88 L 50 72 L 26 88 L 34 60 L 10 42 L 40 38 Z" />
            </svg>
            {/* 内側のハイライト */}
            <div className="absolute inset-2 rounded-[28px] border border-white/30 pointer-events-none" />
          </div>
        </div>

        {/* アプリ名 */}
        <h1
          className={`text-5xl font-black mb-2 transition-all duration-700 delay-100 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
          style={{
            background: "linear-gradient(135deg, #FF4DA6, #C77DFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          スマプリ
        </h1>

        {/* キャッチフレーズ */}
        <p
          className={`text-sm text-gray-600 mb-1 transition-all duration-700 delay-200 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          ✨ スマホでプリクラ撮り放題 ✨
        </p>
        <p
          className={`text-xs text-gray-400 mb-12 transition-all duration-700 delay-300 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          6種類の盛り方から選べる
        </p>

        {/* 特徴リスト */}
        <div
          className={`w-full max-w-xs space-y-2 mb-10 transition-all duration-700 delay-400 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          {[
            { icon: "📸", text: "ワンタップで簡単撮影" },
            { icon: "💄", text: "6種類のメイクプリセット" },
            { icon: "🎀", text: "フレーム・デコ・フィルター" },
            { icon: "💾", text: "その場で保存＆シェア" },
          ].map((feat, i) => (
            <div
              key={i}
              className="glass-panel rounded-2xl px-4 py-2.5 flex items-center gap-3"
            >
              <span className="text-xl">{feat.icon}</span>
              <span className="text-xs font-bold text-gray-700">{feat.text}</span>
            </div>
          ))}
        </div>

        {/* スタートボタン */}
        <button
          onClick={onStart}
          className={`btn-puffy text-base px-12 py-4 transition-all duration-700 delay-500 ${
            mounted ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          撮影スタート 📸
        </button>

        {/* サブ情報 */}
        <p
          className={`text-[10px] text-gray-400 mt-6 transition-all duration-700 delay-600 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
        >
          カメラの許可が必要です
        </p>
      </div>

      {/* 下部の装飾バー */}
      <div className="pb-6 safe-bottom text-center relative z-10">
        <p className="text-[10px] text-gray-400">
          by <span className="font-bold text-neon-pink">天照</span> ✨
        </p>
      </div>
    </div>
  );
}
