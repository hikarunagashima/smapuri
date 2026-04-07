"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { TemplateSelector } from "./TemplateSelector";
import { AdjustmentPanel } from "./AdjustmentPanel";
import { LUTPresetSelector } from "./LUTPresetSelector";
import { DoodleToolbar } from "./DoodleToolbar";
import { compositeImage } from "@/lib/canvas";
import { downloadImage } from "@/lib/download";
import { DEFAULT_VALUES, applyAdjustments, toCssFilter, type AdjustmentValues } from "@/lib/adjustments";
import { applyMakeupOnly, detectFaceLandmarks, DEFAULT_MAKEUP, type MakeupValues } from "@/lib/face-transform";
import { buildSkinMask } from "@/lib/skin-mask";
import { applyLUT, getLUT, type LUTPresetId } from "@/lib/lut";
import type { DoodleElement, PenType } from "@/lib/doodle-types";
import type { DoodleCanvasHandle } from "./DoodleCanvas";

// react-konvaはSSR非対応のためdynamic import
const DoodleCanvas = dynamic(() => import("./DoodleCanvas").then((m) => ({ default: m.DoodleCanvas })), {
  ssr: false,
});

type Props = {
  transformedImage: string;
  initialMakeup?: MakeupValues;
  onRetake: () => void;
  onBackToPreset?: () => void;
};

type EditTab = "filter" | "adjust" | "deco" | "doodle";

export function EditView({ transformedImage, initialMakeup, onRetake, onBackToPreset }: Props) {
  const [tab, setTab] = useState<EditTab>("filter");
  const [selectedFrame, setSelectedFrame] = useState("none");
  const [selectedStamp, setSelectedStamp] = useState("none");
  const [lutPreset, setLutPreset] = useState<LUTPresetId>("natural");
  const [lutIntensity, setLutIntensity] = useState(75);
  const [adjustValues, setAdjustValues] = useState<AdjustmentValues>(DEFAULT_VALUES);
  const [makeupValues, setMakeupValues] = useState<MakeupValues>(initialMakeup || DEFAULT_MAKEUP);
  const skinMaskRef = useRef<HTMLCanvasElement | null>(null);
  const [maskReady, setMaskReady] = useState(false);
  const [finalPreviewUrl, setFinalPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [comparing, setComparing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 落書き状態
  const [doodleElements, setDoodleElements] = useState<DoodleElement[]>([]);
  const [doodleHistory, setDoodleHistory] = useState<DoodleElement[][]>([[]]);
  const [doodleHistoryIdx, setDoodleHistoryIdx] = useState(0);
  const [doodleTool, setDoodleTool] = useState<"pen" | "stamp" | "text" | "select">("pen");
  const [penType, setPenType] = useState<PenType>("normal");
  const [penColor, setPenColor] = useState("#FF4DA6");
  const [penWidth, setPenWidth] = useState(8);
  const [doodleStamp, setDoodleStamp] = useState<string | null>("❤️");
  const [textInput, setTextInput] = useState("");
  const [textSize, setTextSize] = useState(36);
  const [textColor, setTextColor] = useState("#FF4DA6");
  const [textOutline, setTextOutline] = useState<"none" | "white" | "black">("white");
  const doodleCanvasRef = useRef<DoodleCanvasHandle>(null);
  const previewWrapperRef = useRef<HTMLDivElement>(null);
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });

  // CSSフィルター（即時、GPU高速）
  const cssFilter = toCssFilter(adjustValues);

  // 落書き要素の変更を履歴に記録
  const updateDoodleElements = useCallback((next: DoodleElement[]) => {
    setDoodleElements(next);
    // pointer up時のみ履歴に追加（drawing中は追加しない）
    // 簡略化: 要素数が変わったか、ストロークが完了したときに履歴を更新
  }, []);

  const commitDoodleHistory = useCallback(() => {
    setDoodleHistory((prev) => {
      const truncated = prev.slice(0, doodleHistoryIdx + 1);
      return [...truncated, doodleElements].slice(-30); // 最大30履歴
    });
    setDoodleHistoryIdx((idx) => Math.min(idx + 1, 29));
  }, [doodleElements, doodleHistoryIdx]);

  const handleDoodleUndo = useCallback(() => {
    if (doodleHistoryIdx > 0) {
      const newIdx = doodleHistoryIdx - 1;
      setDoodleHistoryIdx(newIdx);
      setDoodleElements(doodleHistory[newIdx] || []);
    }
  }, [doodleHistory, doodleHistoryIdx]);

  const handleDoodleRedo = useCallback(() => {
    if (doodleHistoryIdx < doodleHistory.length - 1) {
      const newIdx = doodleHistoryIdx + 1;
      setDoodleHistoryIdx(newIdx);
      setDoodleElements(doodleHistory[newIdx] || []);
    }
  }, [doodleHistory, doodleHistoryIdx]);

  const handleDoodleClear = useCallback(() => {
    if (doodleElements.length === 0) return;
    if (confirm("ぜんぶ消す？")) {
      setDoodleElements([]);
      setDoodleHistory((prev) => [...prev.slice(0, doodleHistoryIdx + 1), []].slice(-30));
      setDoodleHistoryIdx((idx) => Math.min(idx + 1, 29));
    }
  }, [doodleElements, doodleHistoryIdx]);

  // プレビューサイズの計算
  useEffect(() => {
    if (!previewWrapperRef.current) return;
    const rect = previewWrapperRef.current.getBoundingClientRect();
    setPreviewSize({ width: rect.width, height: rect.height });

    const observer = new ResizeObserver(() => {
      const r = previewWrapperRef.current?.getBoundingClientRect();
      if (r) setPreviewSize({ width: r.width, height: r.height });
    });
    observer.observe(previewWrapperRef.current);
    return () => observer.disconnect();
  }, []);

  // デバウンスされたCanvas処理
  const scheduleCanvasUpdate = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const withMakeup = await applyMakeupOnly(transformedImage, makeupValues);

        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = reject;
          img.src = withMakeup;
        });

        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 2048;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, 2048, 2048);

        applyLUT(ctx, 2048, 2048, getLUT(lutPreset), lutIntensity / 100);
        applyAdjustments(ctx, 2048, 2048, adjustValues, skinMaskRef.current);

        if (selectedFrame !== "none" || selectedStamp !== "none") {
          const composited = await compositeImage(
            canvas.toDataURL("image/png"),
            selectedFrame,
            selectedStamp
          );
          canvasRef.current = composited;
          setFinalPreviewUrl(composited.toDataURL("image/png"));
        } else {
          canvasRef.current = canvas;
          setFinalPreviewUrl(canvas.toDataURL("image/png"));
        }
      } catch {
        // ignore
      }
    }, 800);
  }, [transformedImage, adjustValues, makeupValues, lutPreset, lutIntensity, selectedFrame, selectedStamp]);

  // 初回マウント時に肌マスクを生成
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { landmarks } = await detectFaceLandmarks(transformedImage, 2048);
        if (cancelled || !landmarks || landmarks.length === 0) return;
        const mask = buildSkinMask(landmarks[0], 2048);
        skinMaskRef.current = mask;
        setMaskReady(true);
      } catch (err) {
        console.warn("Skin mask generation failed:", err);
      }
    })();
    return () => { cancelled = true; };
  }, [transformedImage]);

  useEffect(() => {
    scheduleCanvasUpdate();
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [scheduleCanvasUpdate, maskReady]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      const withMakeup = await applyMakeupOnly(transformedImage, makeupValues);

      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = withMakeup;
      });

      const canvas = document.createElement("canvas");
      canvas.width = 2048;
      canvas.height = 2048;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 2048, 2048);
      applyLUT(ctx, 2048, 2048, getLUT(lutPreset), lutIntensity / 100);
      applyAdjustments(ctx, 2048, 2048, adjustValues, skinMaskRef.current);

      let finalCanvas = canvas;
      if (selectedFrame !== "none" || selectedStamp !== "none") {
        finalCanvas = await compositeImage(
          canvas.toDataURL("image/png"),
          selectedFrame,
          selectedStamp
        );
      }

      // 落書きレイヤーを合成
      if (doodleElements.length > 0 && doodleCanvasRef.current) {
        const doodleDataUrl = doodleCanvasRef.current.exportImage();
        if (doodleDataUrl) {
          const doodleImg = new Image();
          await new Promise<void>((resolve, reject) => {
            doodleImg.onload = () => resolve();
            doodleImg.onerror = reject;
            doodleImg.src = doodleDataUrl;
          });
          finalCanvas.getContext("2d")!.drawImage(doodleImg, 0, 0, 2048, 2048);
        }
      }

      await downloadImage(finalCanvas);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = finalPreviewUrl || transformedImage;

  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* Top bar */}
      <div className="safe-top flex items-center justify-between px-4 pt-4 pb-2">
        {onBackToPreset ? (
          <button onClick={onBackToPreset} className="btn-puffy-secondary text-xs px-3 py-1.5">
            ← 盛り方変更
          </button>
        ) : (
          <button onClick={onRetake} className="btn-puffy-secondary text-xs px-3 py-1.5">
            もう一回 ↩
          </button>
        )}
        <span className="text-neon-pink font-bold text-base">✨ スマプリ ✨</span>
        <button onClick={onRetake} className="btn-puffy-secondary text-xs px-3 py-1.5">
          撮り直し
        </button>
      </div>

      {/* Preview image */}
      <div className="flex-1 flex items-center justify-center px-4 py-2">
        <div
          ref={previewWrapperRef}
          className="relative w-full max-w-sm aspect-square rounded-3xl overflow-hidden shadow-xl shadow-neon-pink/20 border-2 border-white/50"
        >
          {tab === "doodle" ? (
            // 落書きモード: Konva Canvas
            previewSize.width > 0 && (
              <DoodleCanvas
                ref={doodleCanvasRef}
                baseImage={previewUrl}
                width={previewSize.width}
                height={previewSize.height}
                tool={doodleTool}
                penType={penType}
                penColor={penColor}
                penWidth={penWidth}
                selectedStamp={doodleStamp}
                textInput={textInput}
                textSize={textSize}
                textColor={textColor}
                textOutline={textOutline}
                elements={doodleElements}
                onElementsChange={(els) => {
                  setDoodleElements(els);
                  // ストローク追加時のみ履歴に記録
                  if (els.length > doodleElements.length) {
                    setDoodleHistory((prev) => [...prev.slice(0, doodleHistoryIdx + 1), els].slice(-30));
                    setDoodleHistoryIdx((idx) => Math.min(idx + 1, 29));
                  }
                }}
              />
            )
          ) : (
            // 通常モード: 加工済み画像
            <div
              onTouchStart={() => setComparing(true)}
              onTouchEnd={() => setComparing(false)}
              onMouseDown={() => setComparing(true)}
              onMouseUp={() => setComparing(false)}
              className="relative w-full h-full"
            >
              <img
                src={comparing ? transformedImage : previewUrl}
                alt="スマプリ画像"
                className="w-full h-full object-cover transition-[filter] duration-100 ease-out"
                style={!comparing && !finalPreviewUrl ? { filter: cssFilter } : undefined}
              />
              {/* 落書きが乗ってる場合は重ねて表示 */}
              {doodleElements.length > 0 && previewSize.width > 0 && (
                <div className="absolute inset-0 pointer-events-none">
                  <DoodleCanvas
                    baseImage="data:image/png;base64,iVBORw0KGgo="
                    width={previewSize.width}
                    height={previewSize.height}
                    tool="select"
                    penType="normal"
                    penColor="#FF4DA6"
                    penWidth={8}
                    selectedStamp={null}
                    textInput=""
                    textSize={36}
                    textColor="#FF4DA6"
                    textOutline="white"
                    elements={doodleElements}
                    onElementsChange={() => {}}
                  />
                </div>
              )}
              {comparing && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center">
                  <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full">加工前</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hint */}
      {tab !== "doodle" && (
        <p className="text-center text-[10px] text-gray-400 mb-1">長押しで加工前と比較 👆</p>
      )}

      {/* Bottom panel */}
      <div className="glass-panel rounded-t-3xl px-4 pt-3 pb-6 safe-bottom max-h-[50vh] overflow-y-auto">
        {/* Tab switcher */}
        <div className="flex gap-1 mb-3">
          {([
            { id: "filter", icon: "✨", label: "フィルタ" },
            { id: "adjust", icon: "🎨", label: "調整" },
            { id: "doodle", icon: "🖍", label: "らくがき" },
            { id: "deco", icon: "🎀", label: "デコ" },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${
                tab === t.id
                  ? "bg-gradient-to-r from-neon-pink/20 to-neon-purple/20 text-neon-pink border-2 border-neon-pink/30"
                  : "bg-white/50 text-gray-400 border-2 border-transparent"
              }`}
            >
              <div className="text-base">{t.icon}</div>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "filter" && (
          <LUTPresetSelector
            selected={lutPreset}
            intensity={lutIntensity}
            onSelect={setLutPreset}
            onIntensityChange={setLutIntensity}
          />
        )}
        {tab === "adjust" && (
          <AdjustmentPanel
            values={adjustValues}
            onChange={(v) => {
              setAdjustValues(v);
              setFinalPreviewUrl(null);
            }}
            makeup={makeupValues}
            onMakeupChange={(m) => {
              setMakeupValues(m);
            }}
          />
        )}
        {tab === "doodle" && (
          <DoodleToolbar
            tool={doodleTool}
            setTool={setDoodleTool}
            penType={penType}
            setPenType={setPenType}
            penColor={penColor}
            setPenColor={setPenColor}
            penWidth={penWidth}
            setPenWidth={setPenWidth}
            selectedStamp={doodleStamp}
            setSelectedStamp={setDoodleStamp}
            textInput={textInput}
            setTextInput={setTextInput}
            textSize={textSize}
            setTextSize={setTextSize}
            textColor={textColor}
            setTextColor={setTextColor}
            textOutline={textOutline}
            setTextOutline={setTextOutline}
            onUndo={handleDoodleUndo}
            onRedo={handleDoodleRedo}
            onClear={handleDoodleClear}
            onPlaceText={() => {
              doodleCanvasRef.current?.placeTextAtCenter();
              setTextInput("");
            }}
            canUndo={doodleHistoryIdx > 0}
            canRedo={doodleHistoryIdx < doodleHistory.length - 1}
          />
        )}
        {tab === "deco" && (
          <TemplateSelector
            selectedFrame={selectedFrame}
            selectedStamp={selectedStamp}
            onSelectFrame={setSelectedFrame}
            onSelectStamp={setSelectedStamp}
          />
        )}

        {/* Save button */}
        <div className="mt-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full btn-puffy text-base disabled:opacity-50"
          >
            {saving ? "保存中... 💫" : "保存する 📥"}
          </button>
        </div>
      </div>
    </div>
  );
}
