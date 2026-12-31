"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { EDITORIAL_EASE } from "@/UI/Motion/EditorialMotion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

export function Reveal({ children, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"ssr" | "pending" | "in">("ssr");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const viewHeight =
      window.innerHeight || document.documentElement.clientHeight;
    if (rect.top <= viewHeight + 120) {
      setState("in");
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setState("in");
      return;
    }

    setState("pending");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top <= viewHeight + 120
          ) {
            setState("in");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stateClass =
    state === "in" ? "is-in" : state === "pending" ? "is-pending" : "";

  return (
    <m.div
      ref={ref}
      initial={false}
      animate={
        state === "pending" ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }
      }
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className={`reveal ${stateClass} ${className}`.trim()}
    >
      {children}
    </m.div>
  );
}
