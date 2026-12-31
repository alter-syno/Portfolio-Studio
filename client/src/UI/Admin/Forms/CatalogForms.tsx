"use client";

import {
  type FormRecord,
  INPUT_CLASS,
  LABEL_CLASS,
  ToneSelect,
  splitComma,
  toBool,
  toStr,
  toStrList,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function TechStackForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Category Name</label>
        <input
          value={toStr(value.category)}
          onChange={(e) => set("category", e.target.value)}
          placeholder="Languages"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Section</label>
        <select
          value={toStr(value.group) || "core"}
          onChange={(e) => set("group", e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="core">Core Stack</option>
          <option value="ai-infra">AI &amp; Infra</option>
        </select>
      </div>
      <div>
        <label className={LABEL_CLASS}>Years Used</label>
        <input
          value={toStr(value.since)}
          onChange={(e) => set("since", e.target.value)}
          placeholder="2024 — 2026"
          className={INPUT_CLASS}
        />
      </div>
      <ToneSelect value={toStr(value.tone)} onChange={(t) => set("tone", t)} />
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Skills / Tools (comma-separated)</label>
        <input
          value={toStrList(value.items).join(", ")}
          onChange={(e) => set("items", splitComma(e.target.value))}
          placeholder="TypeScript, Next.js, Rust"
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}

export function ProjectForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Project Name</label>
        <input
          value={toStr(value.title)}
          onChange={(e) => set("title", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Year</label>
        <input
          value={toStr(value.year)}
          onChange={(e) => set("year", e.target.value)}
          placeholder="2026"
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Short Description</label>
        <textarea
          rows={2}
          value={toStr(value.tagline)}
          onChange={(e) => set("tagline", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Project Link</label>
        <input
          value={toStr(value.url)}
          onChange={(e) => set("url", e.target.value)}
          placeholder="https://github.com/..."
          className={INPUT_CLASS}
        />
      </div>
      <ToneSelect value={toStr(value.tone)} onChange={(t) => set("tone", t)} />
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Tags (comma-separated)</label>
        <input
          value={toStrList(value.tags).join(", ")}
          onChange={(e) => set("tags", splitComma(e.target.value))}
          placeholder="Web, AI, Open Source"
          className={INPUT_CLASS}
        />
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.8rem] text-ink">
        <input
          type="checkbox"
          checked={toBool(value.featured)}
          onChange={(e) => set("featured", e.target.checked)}
        />
        Highlight as featured project
      </label>
    </div>
  );
}
