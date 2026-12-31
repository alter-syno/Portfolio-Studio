"use client";

import {
  type FormRecord,
  INPUT_CLASS,
  LABEL_CLASS,
  toNum,
  toStr,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function ExperienceForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Job Title</label>
        <input
          value={toStr(value.role)}
          onChange={(e) => set("role", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Company</label>
        <input
          value={toStr(value.company)}
          onChange={(e) => set("company", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Company Website (optional)</label>
        <input
          value={toStr(value.companyUrl)}
          onChange={(e) => set("companyUrl", e.target.value)}
          placeholder="https://..."
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Dates</label>
        <input
          value={toStr(value.period)}
          onChange={(e) => set("period", e.target.value)}
          placeholder="2026 — Now"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Location</label>
        <input
          value={toStr(value.location)}
          onChange={(e) => set("location", e.target.value)}
          placeholder="Remote"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Display Order</label>
        <input
          type="number"
          value={toNum(value.sortOrder, 1)}
          onChange={(e) => set("sortOrder", Number(e.target.value))}
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Summary</label>
        <textarea
          rows={3}
          value={toStr(value.summary)}
          onChange={(e) => set("summary", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}

export function EducationForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Degree / Program</label>
        <input
          value={toStr(value.degree)}
          onChange={(e) => set("degree", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>School / University</label>
        <input
          value={toStr(value.institution)}
          onChange={(e) => set("institution", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>School Website</label>
        <input
          value={toStr(value.institutionUrl)}
          onChange={(e) => set("institutionUrl", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Dates</label>
        <input
          value={toStr(value.period)}
          onChange={(e) => set("period", e.target.value)}
          placeholder="2024 — 2026"
          className={INPUT_CLASS}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Details</label>
        <textarea
          rows={3}
          value={toStr(value.details)}
          onChange={(e) => set("details", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}
