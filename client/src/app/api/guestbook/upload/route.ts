import { NextResponse } from "next/server";
import { getGuestbookSession } from "@/Auth/NextAuthConfig";
import { CloudinaryUploadService } from "@/Infrastructure/Media/CloudinaryUploadService";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in with Google or GitHub to upload images." },
      { status: 401 }
    );
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please choose an image file." },
      { status: 400 }
    );
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, AVIF, and GIF images are allowed." },
      { status: 422 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Each image must be 5 MB or smaller." },
      { status: 422 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploader = new CloudinaryUploadService();
    const uploaded = await uploader.uploadImageBuffer({
      buffer,
      mimeType: file.type,
      folder: "portfolio/guestbook",
      preset: "compact",
    });

    return NextResponse.json({
      data: uploaded,
      message: "Image optimized and uploaded.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Image upload failed: ${err.message}`
            : "Image upload failed.",
      },
      { status: 502 }
    );
  }
}
