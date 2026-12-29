import { NextResponse } from "next/server";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Image upload is not configured." },
      { status: 500 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please choose an image file." },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, and GIF images are allowed." },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 },
      );
    }

    // ImgBB accepts a base64 image; omitting "expiration" keeps the URL permanent.
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const body = new URLSearchParams({
      key: apiKey,
      image: base64,
      name: file.name,
    });

    const response = await fetch(IMGBB_UPLOAD_URL, {
      method: "POST",
      body,
    });
    const data = await response.json();

    if (!response.ok || !data?.success || !data?.data?.url) {
      return NextResponse.json(
        {
          error:
            data?.error?.message || "Image upload failed. Please try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ url: data.data.url as string });
  } catch {
    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 500 },
    );
  }
}