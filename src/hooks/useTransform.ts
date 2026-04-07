"use client";

import { useState, useCallback } from "react";
import { applyPurikuraFilter } from "@/lib/purikura-filter";
import { removeBackground } from "@/lib/background-removal";
import { applyFaceTransform } from "@/lib/face-transform";
import type { BackgroundType } from "@/lib/background-removal";

type TransformState = "idle" | "uploading" | "transforming" | "done" | "error";
type TransformMode = "client" | "api";

export function useTransform() {
  const [state, setState] = useState<TransformState>("idle");
  const [statusText, setStatusText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [mode, setMode] = useState<TransformMode>("client");
  const [bgType, setBgType] = useState<BackgroundType>("white");
  const [bgEnabled, setBgEnabled] = useState(true);

  const transformWithClient = useCallback(async (imageDataUrl: string, bg: BackgroundType, bgOn: boolean) => {
    setState("transforming");
    setErrorMessage("");
    setResult(null);

    try {
      let processed = imageDataUrl;

      // Step 1: 背景除去
      if (bgOn) {
        setStatusText("背景を除去中...");
        try {
          processed = await removeBackground(processed, bg);
        } catch (err) {
          console.warn("Background removal failed:", err);
        }
      }

      // Step 2: デカ目・小顔・キャッチライト（控えめに）
      setStatusText("デカ目・小顔処理中...");
      try {
        processed = await applyFaceTransform(processed, 1.15, 0.04);
      } catch (err) {
        console.warn("Face transform failed:", err);
      }

      // Step 3: プリクラフィルター（美肌・色調・光沢）
      setStatusText("スマプリ加工中...");
      processed = await applyPurikuraFilter(processed);

      setResult(processed);
      setStatusText("");
      setState("done");
    } catch (err) {
      const e = err as Error;
      setErrorMessage(e.message || "フィルター適用中にエラーが発生しました");
      setStatusText("");
      setState("error");
    }
  }, []);

  const transformWithApi = useCallback(async (imageDataUrl: string) => {
    setState("uploading");
    setErrorMessage("");
    setResult(null);

    try {
      const base64 = imageDataUrl.replace(/^data:image\/\w+;base64,/, "");
      setState("transforming");

      const res = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `変換に失敗しました (${res.status})`);
      }

      const data = await res.json();
      setResult(data.image);
      setState("done");
    } catch (err) {
      const e = err as Error;
      setErrorMessage(e.message || "画像の変換中にエラーが発生しました");
      setState("error");
    }
  }, []);

  const transform = useCallback(
    async (imageDataUrl: string) => {
      if (mode === "client") {
        await transformWithClient(imageDataUrl, bgType, bgEnabled);
      } else {
        await transformWithApi(imageDataUrl);
      }
    },
    [mode, bgType, bgEnabled, transformWithClient, transformWithApi]
  );

  const reset = useCallback(() => {
    setState("idle");
    setResult(null);
    setErrorMessage("");
    setStatusText("");
  }, []);

  return { state, statusText, result, errorMessage, mode, setMode, bgType, setBgType, bgEnabled, setBgEnabled, transform, reset };
}
