"use client";

import { useRef, useState, useCallback, useEffect } from "react";

type CameraState = "idle" | "requesting" | "active" | "denied" | "error";

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>("idle");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [errorMessage, setErrorMessage] = useState("");

  const startCamera = useCallback(async (facing: "user" | "environment" = facingMode) => {
    // HTTPS check
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setState("error");
      setErrorMessage(
        "カメラにはHTTPS接続が必要です。"
      );
      return;
    }

    // mediaDevices API check
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setState("error");
      setErrorMessage("このブラウザはカメラに対応していません。");
      return;
    }

    setState("requesting");
    setErrorMessage("");

    // Stop existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    try {
      // Timeout: 15秒でカメラが起動しなければエラー
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("TIMEOUT")), 15000)
      );

      const stream = await Promise.race([
        navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facing,
            width: { ideal: 1920 },
            height: { ideal: 2560 },
          },
          audio: false,
        }),
        timeoutPromise,
      ]);

      streamRef.current = stream;

      // videoRefが準備できるまで少し待つ
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        // iOS Safari対応: playsinline属性を確実に設定
        video.setAttribute("playsinline", "true");
        video.setAttribute("webkit-playsinline", "true");
        try {
          await video.play();
        } catch (playErr) {
          // autoplayが失敗する場合がある（ユーザー操作が必要）
          console.warn("Video play failed, waiting for user interaction:", playErr);
        }
        setState("active");
      } else {
        // videoRefがまだない場合、少し待ってリトライ
        await new Promise((r) => setTimeout(r, 500));
        const retryVideo = videoRef.current;
        if (retryVideo) {
          retryVideo.srcObject = stream;
          retryVideo.setAttribute("playsinline", "true");
          retryVideo.setAttribute("webkit-playsinline", "true");
          try {
            await retryVideo.play();
          } catch {
            // ignore
          }
          setState("active");
        } else {
          setState("error");
          setErrorMessage("カメラの表示に失敗しました。ページを再読み込みしてください。");
        }
      }
    } catch (err) {
      const e = err as Error;
      if (e.message === "TIMEOUT") {
        setState("error");
        setErrorMessage("カメラの起動がタイムアウトしました。カメラの許可を確認してください。");
      } else if (e.name === "NotAllowedError" || e.name === "PermissionDeniedError") {
        setState("denied");
        setErrorMessage("カメラの許可が必要です。設定からカメラへのアクセスを許可してください。");
      } else if (e.name === "NotFoundError") {
        setState("error");
        setErrorMessage("カメラが見つかりませんでした。");
      } else if (e.name === "NotReadableError" || e.name === "AbortError") {
        setState("error");
        setErrorMessage("カメラが他のアプリで使用中です。");
      } else if (e.name === "OverconstrainedError") {
        // facingMode制約が厳しすぎる場合、制約なしでリトライ
        try {
          const fallbackStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
          streamRef.current = fallbackStream;
          const video = videoRef.current;
          if (video) {
            video.srcObject = fallbackStream;
            try { await video.play(); } catch { /* ignore */ }
            setState("active");
          }
        } catch {
          setState("error");
          setErrorMessage("カメラを起動できませんでした。");
        }
      } else {
        setState("error");
        setErrorMessage(`カメラエラー: ${e.name || e.message}`);
      }
    }
  }, [facingMode]);

  const flipCamera = useCallback(() => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    if (state === "active") {
      startCamera(next);
    }
  }, [facingMode, state, startCamera]);

  const capture = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || state !== "active") return null;

    const canvas = document.createElement("canvas");
    const size = 2048;
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const cropSize = Math.min(vw, vh);
    const sx = (vw - cropSize) / 2;
    const sy = (vh - cropSize) / 2;

    if (facingMode === "user") {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, size, size);

    return canvas.toDataURL("image/jpeg", 0.85);
  }, [state, facingMode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setState("idle");
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return {
    videoRef,
    state,
    facingMode,
    errorMessage,
    startCamera,
    flipCamera,
    capture,
    stopCamera,
  };
}
