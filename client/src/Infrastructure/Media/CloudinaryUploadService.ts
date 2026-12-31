import { v2 as cloudinary } from "cloudinary";
import { EnvConfigValidator } from "@/Config/Env";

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
  }): Promise<{
    url: string;
    publicId: string;
    width: number;
    height: number;
  }> {
    this.ensureConfigured();
    const dataUri = `data:${params.mimeType};base64,${params.buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: params.folder,
      public_id: params.publicId,
      overwrite: true,
      resource_type: "image",
      quality: "auto:good",
      fetch_format: "auto",
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    };
  }
}
