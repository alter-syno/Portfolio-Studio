"use client";

import { CheckCircle2 } from "lucide-react";

export function ContactSuccessCard({
  message,
  onReset,
}: {
  message: string;
  onReset: () => void;
}) {
  return (
    <div
      role="status"
      className="fade-up rounded-[2px] border border-forest bg-paper-card p-8 text-center shadow-[6px_8px_0_var(--ink)]"
      style={{ ["--step" as string]: 0 }}
    >
      <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-forest" />
      <h2 className="m-0 font-serif text-[1.6rem] font-normal text-ink">
        Message Sent
      </h2>
      <p className="mx-auto mt-3 mb-6 max-w-md font-mono text-[0.84rem] leading-relaxed text-ink-soft">
        {message}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="cursor-pointer rounded-[2px] border border-ink bg-ink px-5 py-2.5 font-mono text-[0.82rem] text-paper hover:opacity-90"
      >
        Send another message
      </button>
    </div>
  );
}
