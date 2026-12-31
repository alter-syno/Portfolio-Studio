"use client";

import {
  type FormRecord,
  INPUT_CLASS,
  ImageField,
  LABEL_CLASS,
  splitLines,
  toNum,
  toStr,
  toStrList,
} from "@/UI/Admin/Forms/FormPrimitives";

interface FormProps {
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function ProfileForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  const setNested = (parent: string, k: string, v: unknown) => {
    const cur = (value[parent] as FormRecord | undefined) ?? {};
    onChange({ ...value, [parent]: { ...cur, [k]: v } });
  };

  const nextUp = (value.nextUp as FormRecord | undefined) ?? {};
  const portrait = (value.portrait as FormRecord | undefined) ?? {};
  const favTrack = (value.favoriteTrack as FormRecord | undefined) ?? {};

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>First Name</label>
          <input
            value={toStr(value.firstName)}
            onChange={(e) => set("firstName", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Last Name</label>
          <input
            value={toStr(value.lastName)}
            onChange={(e) => set("lastName", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Full Name</label>
          <input
            value={toStr(value.fullName)}
            onChange={(e) => set("fullName", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Role / Headline</label>
          <input
            value={toStr(value.role)}
            onChange={(e) => set("role", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Contact Email</label>
          <input
            type="email"
            value={toStr(value.email)}
            onChange={(e) => set("email", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>GitHub Link</label>
          <input
            value={toStr(value.githubUrl)}
            onChange={(e) => set("githubUrl", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>CV / Resume Link</label>
          <input
            value={toStr(value.cvUrl)}
            onChange={(e) => set("cvUrl", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Home Intro Bio</label>
        <textarea
          rows={3}
          value={toStr(value.heroBio)}
          onChange={(e) => set("heroBio", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Short About Bio</label>
        <textarea
          rows={2}
          value={toStr(value.aboutShortBio)}
          onChange={(e) => set("aboutShortBio", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>
          Full About Bio (one paragraph per line)
        </label>
        <textarea
          rows={4}
          value={toStrList(value.aboutLongBio).join("\n")}
          onChange={(e) => set("aboutLongBio", splitLines(e.target.value))}
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Footer Note</label>
        <input
          value={toStr(value.footerSubtext)}
          onChange={(e) => set("footerSubtext", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <div className="space-y-3 rounded-[2px] border border-rule bg-paper/60 p-4">
        <ImageField
          fieldKey="portrait.src"
          label="Portrait Photo"
          value={toStr(portrait.src)}
          folder="portfolio/profile"
          onChange={(url) => setNested("portrait", "src", url)}
        />
        <div>
          <label className={LABEL_CLASS}>Portrait Caption</label>
          <input
            value={toStr(portrait.alt)}
            onChange={(e) => setNested("portrait", "alt", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[2px] border border-rule bg-paper/60 p-4 min-[768px]:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Next Up Label</label>
          <input
            value={toStr(nextUp.label)}
            onChange={(e) => setNested("nextUp", "label", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Next Up Title</label>
          <input
            value={toStr(nextUp.event)}
            onChange={(e) => setNested("nextUp", "event", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Next Up Subtitle</label>
          <input
            value={toStr(nextUp.meta)}
            onChange={(e) => setNested("nextUp", "meta", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Favorite Song</label>
          <input
            value={toStr(favTrack.title)}
            onChange={(e) =>
              setNested("favoriteTrack", "title", e.target.value)
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroPhotoForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Collage Position</label>
        <select
          value={toStr(value.slot) || "shrine"}
          onChange={(e) => set("slot", e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="shrine">Top Center</option>
          <option value="friends">Top Right</option>
          <option value="market">Bottom Right</option>
          <option value="hiking">Bottom Left</option>
        </select>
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
        <ImageField
          fieldKey="src"
          label="Hero Photo"
          value={toStr(value.src)}
          folder="portfolio/hero"
          onChange={(url) => set("src", url)}
        />
      </div>
      <div className="min-[768px]:col-span-2">
        <label className={LABEL_CLASS}>Photo Description</label>
        <input
          value={toStr(value.alt)}
          onChange={(e) => set("alt", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}

export function SocialForm({ value, onChange }: FormProps) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Platform</label>
        <input
          value={toStr(value.name)}
          onChange={(e) => set("name", e.target.value)}
          placeholder="GitHub"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Handle</label>
        <input
          value={toStr(value.handle)}
          onChange={(e) => set("handle", e.target.value)}
          placeholder="@alter-syno"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Profile Link</label>
        <input
          value={toStr(value.url)}
          onChange={(e) => set("url", e.target.value)}
          placeholder="https://..."
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Icon</label>
        <select
          value={toStr(value.icon) || "github"}
          onChange={(e) => set("icon", e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="github">GitHub</option>
          <option value="linkedin">LinkedIn</option>
          <option value="youtube">YouTube</option>
          <option value="instagram">Instagram</option>
          <option value="discord">Discord</option>
          <option value="tiktok">TikTok</option>
        </select>
      </div>
    </div>
  );
}
