import { v2 as cloudinary } from "cloudinary";
import { EnvConfigValidator } from "@/Config/Env";

function toOptimizedDeliveryUrl(secureUrl: string, transform: string): string {
  const marker = "/image/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  return `${secureUrl.slice(0, idx + marker.length)}${transform}/${secureUrl.slice(idx + marker.length)}`;
}

export class CloudinaryUploadService {
  private configured = false;

  private ensureConfigured(): void {
    if (this.configured) return;
    const env = EnvConfigValidator.getServerEnv();
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    this.configured = true;
  }

  public async uploadImageBuffer(params: {
    buffer: Buffer;
    mimeType: string;
    folder: string;
    publicId?: string;
    preset?: "default" | "compact";
  }): Promise<{
    url: string;
    publicId: string;
    width: number;
    height: number;
  }> {
    this.ensureConfigured();
    const dataUri = `data:${params.mimeType};base64,${params.buffer.toString("base64")}`;
    const isCompact = params.preset === "compact";

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: params.folder,
      public_id: params.publicId,
      overwrite: true,
      resource_type: "image",
      quality: isCompact ? "auto:eco" : "auto:good",
      fetch_format: "auto",
      ...(isCompact
        ? {
            transformation: [
              { width: 960, height: 960, crop: "limit" },
              { quality: "auto:eco", fetch_format: "auto" },
            ],
          }
        : {}),
    });

    const url = isCompact
      ? toOptimizedDeliveryUrl(
          result.secure_url,
          "f_auto,q_auto:eco,w_960,c_limit"
        )
      : result.secure_url;

    return {
      url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    };
  }
}
