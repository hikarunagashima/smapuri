"use client";

import { useState, useCallback, useEffect } from "react";
import { useCamera } from "@/hooks/useCamera";
import { useTransform } from "@/hooks/useTransform";
import { StartView } from "@/components/StartView";
import { CameraView } from "@/components/CameraView";
import { LoadingView } from "@/components/LoadingView";
import { PresetGallery } from "@/components/PresetGallery";
import { EditView } from "@/components/EditView";
import type { MakeupPresetId, MakeupValues } from "@/lib/face-transform";

function createDemoImage(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 1024, 1024);
  gradient.addColorStop(0, "#FFB6C1");
  gradient.addColorStop(0.5, "#FF69B4");
  gradient.addColorStop(1, "#DA70D6");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.fillStyle = "white";
  ctx.font = "bold 72px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DEMO", 512, 480);
  ctx.font = "36px sans-serif";
  ctx.fillText("プリクラ風テスト画像", 512, 560);
  return canvas.toDataURL("image/png");
}

type AppState = "start" | "camera" | "transforming" | "preset-select" | "editing";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("start");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedMakeup, setSelectedMakeup] = useState<MakeupValues | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const camera = useCamera();
  const transformer = useTransform();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "edit") {
      const demoImg = createDemoImage();
      setCapturedImage(demoImg);
      setPreviewImage(demoImg);
      setAppState("editing");
    } else if (params.get("demo") === "gallery") {
      const demoImg = createDemoImage();
      setCapturedImage(demoImg);
      setAppState("preset-select");
    } else if (params.get("demo") === "loading") {
      setAppState("transforming");
    } else if (params.get("demo") === "start") {
      setAppState("start");
    }
  }, []);

  const handleStartShooting = useCallback(() => {
    setAppState("camera");
  }, []);

  const handleCapture = useCallback(() => {
    const dataUrl = camera.capture();
    if (dataUrl) {
      setCapturedImage(dataUrl);
      setAppState("transforming");
      camera.stopCamera();
      transformer.transform(dataUrl);
    }
  }, [camera, transformer]);

  // 変換完了 → プリセット選択画面へ
  useEffect(() => {
    if (transformer.state === "done" && transformer.result) {
      setCapturedImage(transformer.result);
      setAppState("preset-select");
    }
  }, [transformer.state, transformer.result]);

  const handleRetake = useCallback(() => {
    setCapturedImage(null);
    setSelectedMakeup(null);
    setPreviewImage(null);
    transformer.reset();
    setAppState("camera");
  }, [transformer]);

  const handleBackToStart = useCallback(() => {
    setCapturedImage(null);
    setSelectedMakeup(null);
    setPreviewImage(null);
    transformer.reset();
    camera.stopCamera();
    setAppState("start");
  }, [transformer, camera]);

  const handlePresetSelect = useCallback(
    (_: MakeupPresetId, values: MakeupValues, url: string) => {
      setSelectedMakeup(values);
      setPreviewImage(url);
      setAppState("editing");
    },
    []
  );

  const handleBackToPreset = useCallback(() => {
    setAppState("preset-select");
  }, []);

  if (appState === "start") {
    return <StartView onStart={handleStartShooting} />;
  }

  if (appState === "camera") {
    return (
      <CameraView
        videoRef={camera.videoRef}
        state={camera.state}
        facingMode={camera.facingMode}
        errorMessage={camera.errorMessage}
        mode={transformer.mode}
        bgType={transformer.bgType}
        bgEnabled={transformer.bgEnabled}
        onModeChange={transformer.setMode}
        onBgTypeChange={transformer.setBgType}
        onBgEnabledChange={transformer.setBgEnabled}
        onStart={camera.startCamera}
        onFlip={camera.flipCamera}
        onCapture={handleCapture}
      />
    );
  }

  if (appState === "transforming") {
    if (transformer.state === "error") {
      return (
        <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 text-center">
          <div className="text-5xl mb-4">😢</div>
          <p className="text-lg text-gray-700 mb-2">変換に失敗しました</p>
          <p className="text-sm text-gray-500 mb-6">{transformer.errorMessage}</p>
          <div className="flex gap-3">
            <button
              onClick={handleRetake}
              className="btn-puffy-secondary text-sm px-5 py-2.5"
            >
              撮り直す
            </button>
            <button
              onClick={() => capturedImage && transformer.transform(capturedImage)}
              className="btn-puffy text-sm"
            >
              再試行
            </button>
          </div>
        </div>
      );
    }

    return <LoadingView statusText={transformer.statusText} />;
  }

  if (appState === "preset-select" && capturedImage) {
    return (
      <PresetGallery
        baseImage={capturedImage}
        onSelect={handlePresetSelect}
        onRetake={handleRetake}
      />
    );
  }

  if (appState === "editing" && (previewImage || capturedImage)) {
    return (
      <EditView
        transformedImage={previewImage || capturedImage!}
        initialMakeup={selectedMakeup || undefined}
        onRetake={handleRetake}
        onBackToPreset={handleBackToPreset}
      />
    );
  }

  return null;
}
