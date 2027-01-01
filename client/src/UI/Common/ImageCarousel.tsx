"use client";

import { useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

export function ImageCarousel({
  images,
  altPrefix = "Attachment",
  heightClass = "h-[190px] sm:h-[220px]",
  onOpenLightbox,
}: {
  images: string[];
  altPrefix?: string;
  heightClass?: string;
  onOpenLightbox?: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const startXRef = useRef<number | null>(null);
  const swipedRef = useRef(false);

  if (!images || images.length === 0) return null;

  const total = images.length;
  const safeIndex = Math.min(index, total - 1);

  function go(next: number) {
    setIndex(Math.max(0, Math.min(total - 1, next)));
  }

  function handleTouchStart(e: TouchEvent) {
    startXRef.current = e.touches[0]?.clientX ?? null;
    swipedRef.current = false;
    setDragOffset(0);
  }

  function handleTouchMove(e: TouchEvent) {
    if (startXRef.current === null || total <= 1) return;
    const dx = (e.touches[0]?.clientX ?? startXRef.current) - startXRef.current;
    if (Math.abs(dx) > 8) swipedRef.current = true;
    setDragOffset(dx);
  }

  function handleTouchEnd() {
    if (startXRef.current !== null && total > 1) {
      if (dragOffset <= -40 && safeIndex < total - 1) go(safeIndex + 1);
      else if (dragOffset >= 40 && safeIndex > 0) go(safeIndex - 1);
    }
    startXRef.current = null;
    setDragOffset(0);
  }

  return (
    <div
      className={`group relative w-full overflow-hidden rounded-[2px] border border-rule bg-paper-deep select-none ${heightClass}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className={`flex h-full w-full ${dragOffset === 0 ? "transition-transform duration-300 ease-out" : ""}`}
        style={{
          transform: `translateX(calc(-${safeIndex * 100}% + ${dragOffset}px))`,
        }}
      >
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => {
              if (!swipedRef.current) onOpenLightbox?.(i);
            }}
            aria-label={`View ${altPrefix} ${i + 1} of ${total} in full screen`}
            className="relative h-full w-full shrink-0 cursor-zoom-in border-0 bg-transparent p-0"
          >
            <img
              src={src}
              alt={`${altPrefix} ${i + 1}`}
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>

      {total > 1 ? (
        <span className="pointer-events-none absolute top-2 right-2 rounded-full bg-ink/75 px-2 py-0.5 font-mono text-[0.62rem] text-paper">
          {safeIndex + 1} / {total}
        </span>
      ) : null}

      <button
        type="button"
        onClick={() => onOpenLightbox?.(safeIndex)}
        aria-label="Open full-screen photo view"
        className="absolute top-2 left-2 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-ink/65 text-paper opacity-90 transition-opacity hover:bg-ink sm:opacity-0 sm:group-hover:opacity-100"
      >
        <Expand className="h-3.5 w-3.5" />
      </button>

      {total > 1 && safeIndex > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            go(safeIndex - 1);
          }}
          aria-label="Previous photo"
          className="absolute top-1/2 left-2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/70 text-paper transition-opacity hover:bg-ink sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      ) : null}

      {total > 1 && safeIndex < total - 1 ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            go(safeIndex + 1);
          }}
          aria-label="Next photo"
          className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/70 text-paper transition-opacity hover:bg-ink sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      ) : null}

      {total > 1 ? (
        <div className="pointer-events-none absolute right-0 bottom-2 left-0 flex items-center justify-center gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(i);
              }}
              aria-label={`Go to photo ${i + 1}`}
              className={`pointer-events-auto h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all ${
                i === safeIndex ? "w-4 bg-paper" : "w-1.5 bg-paper/55"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
