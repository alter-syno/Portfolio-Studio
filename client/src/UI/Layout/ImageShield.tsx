"use client";

import { useEffect } from "react";

export function ImageShield() {
  useEffect(() => {
    const preventOnImage = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.tagName === "IMG" ||
        target.closest(".photo, .vinyl-label-img, .footer-ridges-wrap")
      ) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventOnImage);
    document.addEventListener("dragstart", preventOnImage);

    return () => {
      document.removeEventListener("contextmenu", preventOnImage);
      document.removeEventListener("dragstart", preventOnImage);
    };
  }, []);

  return null;
}
