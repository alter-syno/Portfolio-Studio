"use client";

import { Upload } from "lucide-react";
import { usePendingMedia } from "@/UI/Admin/Forms/PendingMediaContext";
import { useToast } from "@/UI/Common/ToastProvider";

export type FormRecord = Record<string, unknown>;

export const INPUT_CLASS =
  "w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.83rem] text-ink outline-none transition-colors focus:border-ink";

export const LABEL_CLASS =
  "mb-1 block font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink";

export function toStr(val: unknown): string {
  return typeof val === "string" ? val : "";
}

export function toNum(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function toBool(val: unknown, fallback = false): boolean {
  return typeof val === "boolean" ? val : fallback;
}

export function toStrList(val: unknown): string[] {
  return Array.isArray(val) ? val.map((x) => String(x)) : [];
}

export function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function splitComma(text: string): string[] {
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ImageField({
  fieldKey,
  label,
  value,
  folder,
  onChange,
}: {
  fieldKey: string;
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
}) {
  const { pushToast } = useToast();
  const pendingMedia = usePendingMedia();
  const stagedPreview = pendingMedia?.getPreview(fieldKey) ?? null;
  const displaySrc = stagedPreview || value;

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      pushToast("error", "Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      pushToast("error", "Image must be 5 MB or smaller.");
      return;
    }
    if (pendingMedia) {
      pendingMedia.stageFile(fieldKey, file, folder);
      if (!value) {
        onChange("https://pending-upload.local/image");
      }
      pushToast("info", "Photo preview ready — it will upload when you save.");
    }
  }

  return (
    <div>
      <label className={LABEL_CLASS}>{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value === "https://pending-upload.local/image" ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste photo link or choose a file"
          className={INPUT_CLASS}
        />
        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.74rem] text-ink hover:border-ink hover:bg-paper-deep">
          <Upload className="h-3.5 w-3.5" />
          <span>Choose Photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>
      </div>
      {displaySrc &&
      (displaySrc.startsWith("blob:") ||
        displaySrc.startsWith("https://") ||
        displaySrc.startsWith("/")) ? (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={displaySrc}
            alt={label}
            className="h-20 w-32 rounded-[2px] border border-rule object-cover"
          />
          {stagedPreview ? (
            <span className="font-mono text-[0.7rem] text-forest">
              Preview ready — uploads when you save
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ToneSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className={LABEL_CLASS}>Accent Tone</label>
      <select
        value={value || "forest"}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
      >
        <option value="forest">Forest</option>
        <option value="maroon">Maroon</option>
        <option value="navy">Navy</option>
        <option value="brown">Brown</option>
      </select>
    </div>
  );
}
