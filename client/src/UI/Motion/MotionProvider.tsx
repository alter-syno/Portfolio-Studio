"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import type { ReactNode } from "react";
import { EDITORIAL_EASE } from "@/UI/Motion/EditorialMotion";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
