"use client";

import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { AnimatedModal } from "@/UI/Common/AnimatedModal";
import { SparkleIcon } from "@/UI/Decorations/Icons";

const STORAGE_KEY = "jl_new_year_2027_dismissed";
export const NEW_YEAR_END_MS = new Date("2027-01-04T00:00:00+08:00").getTime();

export function isNewYearGreetingActive(nowMs: number = Date.now()): boolean {
  return nowMs < NEW_YEAR_END_MS;
}

export function NewYearModal({ nowMs }: { nowMs?: number }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isNewYearGreetingActive(nowMs ?? Date.now())) {
      return;
    }
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const timer = window.setTimeout(() => setOpen(true), 420);
    return () => window.clearTimeout(timer);
  }, [nowMs]);

  function handleDismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      setOpen(false);
      return;
    }
    setOpen(false);
  }

  return (
    <AnimatedModal
      open={open}
      onClose={handleDismiss}
      ariaLabel="Happy New Year greeting"
      maxWidthClass="max-w-[500px]"
    >
      <div className="relative p-7 min-[640px]:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(22,21,19,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,21,19,0.05) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -bottom-2 h-auto w-[112px] text-forest opacity-[0.16]"
          viewBox="0 0 160 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M80 148 C 78 112, 76 74, 82 28"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M76 148 C 60 116, 40 94, 24 64"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M84 148 C 102 118, 122 96, 138 68"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M82 28 C 66 14, 72 2, 86 6 C 98 14, 94 26, 82 28 Z"
            fill="currentColor"
          />
          <path
            d="M78 68 C 52 58, 48 36, 66 34 C 80 42, 84 56, 78 68 Z"
            fill="currentColor"
          />
          <path
            d="M82 82 C 108 70, 118 84, 108 98 C 94 102, 84 94, 82 82 Z"
            fill="currentColor"
          />
          <path
            d="M24 64 C 6 56, 6 38, 22 38 C 34 44, 34 56, 24 64 Z"
            fill="currentColor"
          />
          <path
            d="M138 68 C 154 58, 154 40, 138 42 C 126 48, 126 60, 138 68 Z"
            fill="currentColor"
          />
          <rect
            x="44"
            y="148"
            width="72"
            height="10"
            rx="3"
            fill="currentColor"
          />
          <path
            d="M50 158 H110 L101 212 C 100 216, 97 218, 93 218 H67 C 63 218, 60 216, 59 212 L50 158 Z"
            fill="currentColor"
          />
        </svg>

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">
              <SparkleIcon className="h-3.5 w-3.5" />
              <span>DEC 31, 2026 · FINAL COMMIT</span>
            </span>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close New Year greeting"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-rule bg-paper-card text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <h2 className="mt-4 mb-0 font-display text-[clamp(2rem,5vw,2.85rem)] leading-[1.02] font-normal tracking-[-0.025em] text-ink">
            Happy New Year,{" "}
            <em className="font-serif italic text-accent">2027.</em>
          </h2>

          <div className="my-4 h-px w-14 bg-ink" aria-hidden="true" />

          <p className="m-0 font-serif text-[1.05rem] leading-[1.7] text-ink">
            This marks my final coding session of 2026—closing the year with a
            brand-new portfolio built from scratch.
          </p>

          <p className="mt-3 mb-0 font-mono text-[0.8rem] leading-[1.75] text-ink-soft">
            Wishing you a bright, peaceful, and inspired year ahead. Take a look
            around, explore the projects and articles, and feel free to say
            hello.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
            <span className="font-mono text-[0.7rem] text-ink-muted">
              — Jhon Ladines
            </span>

            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-ink bg-ink px-4 py-2 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90"
            >
              <span>Explore portfolio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </AnimatedModal>
  );
}
