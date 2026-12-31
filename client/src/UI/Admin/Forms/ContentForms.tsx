"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  type FormRecord,
  INPUT_CLASS,
  ImageField,
  LABEL_CLASS,
  ToneSelect,
  splitComma,
  splitLines,
  toBool,
  toStr,
  toStrList,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function ContentItemForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Title</label>
        <input
          value={toStr(value.title)}
          onChange={(e) => set("title", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Type</label>
        <select
          value={toStr(value.kind) || "article"}
          onChange={(e) => set("kind", e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="article">Article</option>
          <option value="video">Video</option>
        </select>
      </div>
      <div>
        <label className={LABEL_CLASS}>Date</label>
        <input
          value={toStr(value.date)}
          onChange={(e) => set("date", e.target.value)}
          placeholder="DEC 2026"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Platform</label>
        <input
          value={toStr(value.host)}
          onChange={(e) => set("host", e.target.value)}
          placeholder="Articles or YouTube"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Link</label>
        <input
          value={toStr(value.url)}
          onChange={(e) => set("url", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <ToneSelect value={toStr(value.tone)} onChange={(t) => set("tone", t)} />
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Summary</label>
        <textarea
          rows={2}
          value={toStr(value.description)}
          onChange={(e) => set("description", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <ImageField
          fieldKey="thumbnail"
          label="Cover Photo"
          value={toStr(value.thumbnail)}
          folder="portfolio/content"
          onChange={(url) => set("thumbnail", url)}
        />
      </div>
    </div>
  );
}

export function ArticleForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  const sections = Array.isArray(value.sections)
    ? (value.sections as {
        heading: string;
        paragraphs: string[];
        bullets?: string[];
        code?: string;
      }[])
    : [{ heading: "", paragraphs: [""] }];

  const updateSection = (idx: number, patch: Record<string, unknown>) => {
    set(
      "sections",
      sections.map((s, i) => (i === idx ? { ...s, ...patch } : s))
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Title</label>
          <input
            value={toStr(value.title)}
            onChange={(e) => set("title", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Web Address Slug</label>
          <input
            value={toStr(value.slug)}
            onChange={(e) =>
              set(
                "slug",
                e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
              )
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Date</label>
          <input
            value={toStr(value.date)}
            onChange={(e) => set("date", e.target.value)}
            placeholder="DEC 2026"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Read Time</label>
          <input
            value={toStr(value.readTime)}
            onChange={(e) => set("readTime", e.target.value)}
            placeholder="6 min read"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Topics (comma-separated)</label>
          <input
            value={toStrList(value.tags).join(", ")}
            onChange={(e) => set("tags", splitComma(e.target.value))}
            className={INPUT_CLASS}
          />
        </div>
        <ToneSelect
          value={toStr(value.tone)}
          onChange={(t) => set("tone", t)}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Short Summary</label>
        <textarea
          rows={2}
          value={toStr(value.description)}
          onChange={(e) => set("description", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <ImageField
        fieldKey="thumbnail"
        label="Article Cover Photo"
        value={toStr(value.thumbnail)}
        folder="portfolio/articles"
        onChange={(url) => set("thumbnail", url)}
      />

      <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.8rem] text-ink">
        <input
          type="checkbox"
          checked={toBool(value.published, true)}
          onChange={(e) => set("published", e.target.checked)}
        />
        Published on website
      </label>

      <div className="space-y-3 border-t border-rule pt-4">
        <div className="flex items-center justify-between">
          <span className={LABEL_CLASS}>
            Article Sections ({sections.length})
          </span>
          <button
            type="button"
            onClick={() =>
              set("sections", [
                ...sections,
                { heading: "New Section", paragraphs: [""] },
              ])
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink hover:border-ink"
          >
            <Plus className="h-3 w-3" /> Add Section
          </button>
        </div>

        {sections.map((sec, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-[2px] border border-rule bg-paper/60 p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.7rem] text-ink-muted">
                Section {idx + 1}
              </span>
              {sections.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    set(
                      "sections",
                      sections.filter((_, i) => i !== idx)
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent font-mono text-[0.7rem] text-maroon"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              ) : null}
            </div>
            <input
              value={sec.heading ?? ""}
              onChange={(e) => updateSection(idx, { heading: e.target.value })}
              placeholder="Heading"
              className={INPUT_CLASS}
            />
            <textarea
              rows={3}
              value={(sec.paragraphs ?? []).join("\n")}
              onChange={(e) =>
                updateSection(idx, { paragraphs: splitLines(e.target.value) })
              }
              placeholder="Paragraphs (one per line)"
              className={INPUT_CLASS}
            />
            <textarea
              rows={2}
              value={(sec.bullets ?? []).join("\n")}
              onChange={(e) => {
                const list = splitLines(e.target.value);
                updateSection(idx, { bullets: list.length ? list : undefined });
              }}
              placeholder="Optional bullet points (one per line)"
              className={INPUT_CLASS}
            />
            <textarea
              rows={2}
              value={sec.code ?? ""}
              onChange={(e) =>
                updateSection(idx, { code: e.target.value || undefined })
              }
              placeholder="Optional code example"
              className={INPUT_CLASS}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
