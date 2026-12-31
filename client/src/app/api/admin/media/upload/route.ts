import { NextResponse } from "next/server";
import { getAdminSession, hasAdminPermission } from "@/Auth/NextAuthConfig";
import { CloudinaryUploadService } from "@/Infrastructure/Media/CloudinaryUploadService";
import { adminAuthService } from "@/Services/AdminAuthService";
import { mongoAuditService } from "@/Services/MongoAuditService";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }
  if (!hasAdminPermission(session, "media", "create")) {
    return NextResponse.json(
      { error: "Insufficient permissions to upload images" },
      { status: 403 }
    );
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Invalid multipart form data" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") || "portfolio/uploads").replace(
    /[^a-zA-Z0-9/_-]/g,
    ""
  );

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please choose an image file" },
      { status: 400 }
    );
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, and AVIF images are allowed" },
      { status: 422 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller" },
      { status: 422 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploader = new CloudinaryUploadService();
    const uploaded = await uploader.uploadImageBuffer({
      buffer,
      mimeType: file.type,
      folder,
    });

    await Promise.all([
      adminAuthService.recordAudit(
        session.id,
        "UPLOAD",
        "media",
        uploaded.publicId,
        {
          folder,
        }
      ),
      mongoAuditService.record(session, {
        action: "UPLOAD",
        resource: "media",
        resourceId: uploaded.publicId,
        summary: `Uploaded photo to ${folder}`,
      }),
    ]);

    return NextResponse.json({
      data: uploaded,
      message: "Photo uploaded!",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Cloudinary upload failed: ${err.message}`
            : "Cloudinary upload failed",
      },
      { status: 502 }
    );
  }
}
