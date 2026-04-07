"use client";

type Props = {
  statusText?: string;
};

export function LoadingView({ statusText }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6">
      {/* Sparkle animation */}
      <div className="relative w-32 h-32 mb-8">
        {/* Center sparkle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-16 h-16 text-pink-400 animate-sparkle-spin" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41Z" />
          </svg>
        </div>

        {/* Orbiting sparkles */}
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute w-6 h-6 text-fuchsia-300 animate-sparkle-pulse"
            style={{
              top: `${50 + 40 * Math.sin((i * Math.PI) / 2)}%`,
              left: `${50 + 40 * Math.cos((i * Math.PI) / 2)}%`,
              transform: "translate(-50%, -50%)",
              animationDelay: `${i * 0.3}s`,
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41Z" />
            </svg>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-pink-500 mb-2">
        変換中...
      </h2>
      <p className="text-sm text-gray-500">
        {statusText || "スマプリ加工中..."}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full bg-pink-300 animate-sparkle-pulse"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}
      </div>
    </div>
  );
}
