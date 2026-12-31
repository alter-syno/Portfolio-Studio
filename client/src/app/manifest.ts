import type { MetadataRoute } from "next";
import { SEO_DEFAULTS } from "@/Config/Site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO_DEFAULTS.titleDefault,
    short_name: SEO_DEFAULTS.siteName,
    description: SEO_DEFAULTS.description,
    start_url: "/",
    display: "standalone",
    background_color: SEO_DEFAULTS.themeColor,
    theme_color: SEO_DEFAULTS.themeColor,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
