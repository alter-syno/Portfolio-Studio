"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function ImageLightboxModal({
  images,
  initialIndex = 0,
  open,
  onClose,
}: {
  images: string[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(initialIndex);
  const startXRef = useRef<number | null>(null);
  const deltaXRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      else if (e.key === "ArrowRight")
        setIndex((i) => Math.min(images.length - 1, i + 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length, onClose]);

  if (!mounted || !open || images.length === 0) return null;

  const total = images.length;
  const safeIndex = Math.min(index, total - 1);

  function handleTouchStart(e: TouchEvent) {
    startXRef.current = e.touches[0]?.clientX ?? null;
    deltaXRef.current = 0;
  }

  function handleTouchMove(e: TouchEvent) {
    if (startXRef.current === null) return;
    deltaXRef.current =
      (e.touches[0]?.clientX ?? startXRef.current) - startXRef.current;
  }

  function handleTouchEnd() {
    if (startXRef.current !== null && total > 1) {
      if (deltaXRef.current <= -45 && safeIndex < total - 1) {
        setIndex(safeIndex + 1);
      } else if (deltaXRef.current >= 45 && safeIndex > 0) {
        setIndex(safeIndex - 1);
      }
    }
    startXRef.current = null;
    deltaXRef.current = 0;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen photo viewer"
      onClick={onClose}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink/92 p-4 backdrop-blur-sm"
    >
      <div
        className="mb-3 flex w-full max-w-4xl items-center justify-between font-mono text-[0.76rem] text-paper"
        onClick={(e) => e.stopPropagation()}
      >
        <span>
          {total > 1 ? `${safeIndex + 1} / ${total}` : "Photo preview"}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-paper/30 bg-ink/60 px-2.5 py-1 text-paper hover:border-paper"
        >
          <X className="h-4 w-4" />
          <span>Close</span>
        </button>
      </div>

      <div
        className="relative flex w-full max-w-4xl items-center justify-center"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {total > 1 && safeIndex > 0 ? (
          <button
            type="button"
            onClick={() => setIndex(safeIndex - 1)}
            aria-label="Previous photo"
            className="absolute left-2 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-paper/30 bg-ink/75 text-paper hover:bg-ink"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <img
          src={images[safeIndex]}
          alt={`Photo ${safeIndex + 1} of ${total}`}
          className="max-h-[78vh] max-w-full rounded-[2px] border border-paper/20 object-contain shadow-2xl"
        />

        {total > 1 && safeIndex < total - 1 ? (
          <button
            type="button"
            onClick={() => setIndex(safeIndex + 1)}
            aria-label="Next photo"
            className="absolute right-2 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-paper/30 bg-ink/75 text-paper hover:bg-ink"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {total > 1 ? (
        <div
          className="mt-4 flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View photo ${i + 1}`}
              className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-all ${
                i === safeIndex ? "w-5 bg-paper" : "w-2 bg-paper/45"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>,
    document.body
  );
}
