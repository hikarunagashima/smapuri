export async function downloadImage(canvas: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );

  if (!blob) throw new Error("画像の生成に失敗しました");

  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const filename = `sumapuri_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.png`;

  // Try Web Share API first (better on iOS)
  if (navigator.share && navigator.canShare) {
    const file = new File([blob], filename, { type: "image/png" });
    const shareData = { files: [file] };
    if (navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share failed — fall through to download
      }
    }
  }

  // Fallback: <a download>
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
