import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

const PURIKURA_PROMPT = `A beautiful portrait photo in Japanese purikura photo booth style.
The subject has perfectly smooth, flawless, luminous skin with a soft-focus glow effect.
Slightly enlarged, sparkling eyes with vivid iris color and catchlight reflections.
Slim jawline with a small, delicate face shape (kogao).
Warm pink and peach-toned soft lighting with dreamy, ethereal atmosphere.
Cute and kawaii aesthetic with a hint of sparkle.
Keep the person's features and identity clearly recognizable.
Professional studio quality, high resolution.`;

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "リクエスト上限に達しました。しばらく待ってから再度お試しください。" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { image } = body;

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { error: "画像データが不正です" },
        { status: 400 }
      );
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "APIトークンが設定されていません" },
        { status: 500 }
      );
    }

    // Use SDXL img2img via Replicate
    const output = await replicate.run(
      "stability-ai/sdxl:7762fd07cf82c948c1b602b7b542b0b1a43348bf89e5aed1960bb0c1cc398a8c",
      {
        input: {
          image: `data:image/jpeg;base64,${image}`,
          prompt: PURIKURA_PROMPT,
          negative_prompt: "ugly, blurry, low quality, distorted face, extra limbs, deformed, dark, scary, horror, wrinkles, blemishes, acne, realistic pores",
          prompt_strength: 0.35,
          num_inference_steps: 25,
          guidance_scale: 7.5,
          width: 1024,
          height: 1024,
          scheduler: "K_EULER",
        },
      }
    );

    // Replicate returns an array of URLs or a single URL
    const outputUrl = Array.isArray(output) ? output[0] : output;

    if (!outputUrl || typeof outputUrl !== "string") {
      return NextResponse.json(
        { error: "画像の生成に失敗しました" },
        { status: 500 }
      );
    }

    // Fetch the generated image and convert to base64
    const imageResponse = await fetch(outputUrl);
    const imageBuffer = await imageResponse.arrayBuffer();
    const base64Result = Buffer.from(imageBuffer).toString("base64");

    return NextResponse.json({
      image: `data:image/png;base64,${base64Result}`,
    });
  } catch (error) {
    console.error("Transform error:", error);
    return NextResponse.json(
      { error: "画像の変換中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
