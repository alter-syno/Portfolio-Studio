"use client";

import {
  type FormRecord,
  INPUT_CLASS,
  LABEL_CLASS,
  ToneSelect,
  toBool,
  toStr,
  toStrList,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function ServiceForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Service Title</label>
        <input
          value={toStr(value.title)}
          onChange={(e) => set("title", e.target.value)}
          placeholder="Custom MCP Servers & AI Tooling"
          className={INPUT_CLASS}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Display Number</label>
          <input
            value={toStr(value.number) || "01"}
            onChange={(e) => set("number", e.target.value)}
            placeholder="01"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Sort Order</label>
          <input
            type="number"
            value={Number(value.sortOrder ?? 1)}
            onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
            className={INPUT_CLASS}
          />
        </div>
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Tagline</label>
        <input
          value={toStr(value.tagline)}
          onChange={(e) => set("tagline", e.target.value)}
          placeholder="Short one-line pitch"
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Description</label>
        <textarea
          rows={3}
          value={toStr(value.description)}
          onChange={(e) => set("description", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Deliverables (one per line)</label>
        <textarea
          rows={4}
          value={toStrList(value.deliverables).join("\n")}
          onChange={(e) =>
            set(
              "deliverables",
              e.target.value
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean)
            )
          }
          placeholder="Typed TypeScript or Rust MCP server"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Turnaround</label>
        <input
          value={toStr(value.turnaround)}
          onChange={(e) => set("turnaround", e.target.value)}
          placeholder="1 – 2 weeks"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Ideal For</label>
        <input
          value={toStr(value.idealFor)}
          onChange={(e) => set("idealFor", e.target.value)}
          placeholder="Engineering teams & startups"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Contact CTA Subject</label>
        <input
          value={toStr(value.ctaSubject)}
          onChange={(e) => set("ctaSubject", e.target.value)}
          placeholder="Inquiry: Custom MCP Server Build"
          className={INPUT_CLASS}
        />
      </div>
      <ToneSelect value={toStr(value.tone)} onChange={(t) => set("tone", t)} />
      <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.8rem] text-ink">
        <input
          type="checkbox"
          checked={value.active === undefined ? true : toBool(value.active)}
          onChange={(e) => set("active", e.target.checked)}
        />
        Visible on public /services page
      </label>
    </div>
  );
}

export function GuestbookForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Visitor Name</label>
        <input
          value={toStr(value.name)}
          onChange={(e) => set("name", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Handle (optional)</label>
        <input
          value={toStr(value.handle)}
          onChange={(e) => set("handle", e.target.value)}
          placeholder="@handle"
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Website (optional)</label>
        <input
          value={toStr(value.website)}
          onChange={(e) => set("website", e.target.value)}
          placeholder="https://"
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Note</label>
        <textarea
          rows={3}
          value={toStr(value.message)}
          onChange={(e) => set("message", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div className="flex flex-wrap gap-5 min-[768px]:col-span-2">
        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.8rem] text-ink">
          <input
            type="checkbox"
            checked={
              value.approved === undefined ? true : toBool(value.approved)
            }
            onChange={(e) => set("approved", e.target.checked)}
          />
          Approved (visible on public /guestbook wall)
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[0.8rem] text-ink">
          <input
            type="checkbox"
            checked={toBool(value.pinned)}
            onChange={(e) => set("pinned", e.target.checked)}
          />
          Pinned to top of guestbook
        </label>
      </div>
    </div>
  );
}
