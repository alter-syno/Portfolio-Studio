"use client";

import { m } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export const EDITORIAL_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <m.div
      key={pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
    >
      {children}
    </m.div>
  );
}

interface FadeUpProps {
  children: ReactNode;
  step?: number;
  className?: string;
}

export function FadeUp({ children, step = 0, className = "" }: FadeUpProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: step * 0.04,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

export function ScrollReveal({ children, className = "" }: ScrollRevealProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "120px 0px" }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
}
