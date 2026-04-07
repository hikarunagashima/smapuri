"use client";

import { FRAMES, STAMPS, type FrameTemplate, type StampTemplate } from "@/lib/canvas";

type Props = {
  selectedFrame: string;
  selectedStamp: string;
  onSelectFrame: (id: string) => void;
  onSelectStamp: (id: string) => void;
};

function TemplateItem({
  item,
  selected,
  onSelect,
}: {
  item: FrameTemplate | StampTemplate;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all btn-press ${
        selected
          ? "bg-pink-100 border-2 border-pink-400 ring-2 ring-pink-300/50 shadow-md shadow-pink-200/50"
          : "bg-white/70 border-2 border-transparent"
      }`}
    >
      {item.icon ? (
        <span className="text-2xl">{item.icon}</span>
      ) : (
        <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      )}
      <span className="text-[10px] text-gray-600 leading-none">{item.name}</span>
    </button>
  );
}

export function TemplateSelector({
  selectedFrame,
  selectedStamp,
  onSelectFrame,
  onSelectStamp,
}: Props) {
  return (
    <div className="space-y-3">
      {/* Frames */}
      <div>
        <p className="text-xs font-semibold text-pink-400 mb-2 px-1">フレーム</p>
        <div className="scroll-strip flex gap-2">
          {FRAMES.map((frame) => (
            <TemplateItem
              key={frame.id}
              item={frame}
              selected={selectedFrame === frame.id}
              onSelect={() => onSelectFrame(frame.id)}
            />
          ))}
        </div>
      </div>

      {/* Stamps */}
      <div>
        <p className="text-xs font-semibold text-pink-400 mb-2 px-1">デコ</p>
        <div className="scroll-strip flex gap-2">
          {STAMPS.map((stamp) => (
            <TemplateItem
              key={stamp.id}
              item={stamp}
              selected={selectedStamp === stamp.id}
              onSelect={() => onSelectStamp(stamp.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
