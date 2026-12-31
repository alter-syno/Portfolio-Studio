"use client";

import { m } from "framer-motion";
import { EDITORIAL_EASE } from "@/UI/Motion/EditorialMotion";

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  speed?: number;
  delayMs?: number;
  fetchPriority?: "high" | "low" | "auto";
  loading?: "eager" | "lazy";
}

export function ParallaxImage({
  src,
  alt,
  className = "",
  delayMs = 0,
  fetchPriority = "auto",
  loading = "eager",
}: ParallaxImageProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 14, scale: 1.03 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.7,
        delay: delayMs / 1000,
        ease: EDITORIAL_EASE,
      }}
      className="h-full w-full overflow-hidden"
    >
      <img
        src={src}
        alt={alt}
        decoding="async"
        fetchPriority={fetchPriority}
        loading={loading}
        draggable={false}
        className={className}
      />
    </m.div>
  );
}
