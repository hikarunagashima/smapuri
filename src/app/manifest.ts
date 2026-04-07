import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "スマプリ",
    short_name: "スマプリ",
    description: "スマホでプリクラ撮り放題✨",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFF8FA",
    theme_color: "#FF4DA6",
    categories: ["photo", "entertainment", "lifestyle"],
    lang: "ja",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
