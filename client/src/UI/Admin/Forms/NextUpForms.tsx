"use client";

import {
  type FormRecord,
  INPUT_CLASS,
  LABEL_CLASS,
  ToneSelect,
  splitLines,
  toStr,
  toStrList,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function StudyTrackForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Track Name</label>
          <input
            value={toStr(value.name)}
            onChange={(e) => set("name", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <ToneSelect
          value={toStr(value.tone)}
          onChange={(t) => set("tone", t)}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Tagline</label>
        <input
          value={toStr(value.tagline)}
          onChange={(e) => set("tagline", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Why I&apos;m Learning This</label>
        <textarea
          rows={3}
          value={toStr(value.why)}
          onChange={(e) => set("why", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Core Topics (one per line)</label>
        <textarea
          rows={3}
          value={toStrList(value.focusAreas).join("\n")}
          onChange={(e) => set("focusAreas", splitLines(e.target.value))}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Planned Builds (one per line)</label>
        <textarea
          rows={3}
          value={toStrList(value.buildTargets).join("\n")}
          onChange={(e) => set("buildTargets", splitLines(e.target.value))}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}

export function ComparisonRowForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      <div>
        <label className={LABEL_CLASS}>Comparison Topic</label>
        <input
          value={toStr(value.dimension)}
          onChange={(e) => set("dimension", e.target.value)}
          placeholder="Memory Model"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Go</label>
        <textarea
          rows={2}
          value={toStr(value.go)}
          onChange={(e) => set("go", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Rust</label>
        <textarea
          rows={2}
          value={toStr(value.rust)}
          onChange={(e) => set("rust", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}
