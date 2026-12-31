"use client";

import { useState } from "react";
import { Eye, EyeOff, Upload, X } from "lucide-react";
import { AnimatedModal } from "@/UI/Common/AnimatedModal";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import {
  type AdminRoleItem,
  type AdminRow,
  ROLE_LABELS,
} from "@/UI/Admin/Team/TeamTypes";

export interface TeamMemberFormState {
  username: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  roleId: string;
  profilePhoto: string;
  isActive: boolean;
}

interface TeamMemberModalProps {
  open: boolean;
  editing: AdminRow | null;
  isProtectedAccount?: boolean;
  roles: AdminRoleItem[];
  form: TeamMemberFormState;
  photoPreviewUrl: string | null;
  formError: string | null;
  onChange: (next: TeamMemberFormState) => void;
  onPhotoPick: (file: File) => void;
  onClose: () => void;
  onSave: () => void;
}

export function TeamMemberModal({
  open,
  editing,
  isProtectedAccount = false,
  roles,
  form,
  photoPreviewUrl,
  formError,
  onChange,
  onPhotoPick,
  onClose,
  onSave,
}: TeamMemberModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const selectedRole = roles.find((r) => r.id === form.roleId);
  const set = <K extends keyof TeamMemberFormState>(
    key: K,
    val: TeamMemberFormState[K]
  ) => onChange({ ...form, [key]: val });

  return (
    <AnimatedModal
      open={open}
      ariaLabel={editing ? "Edit team member" : "Add team member"}
      zIndexClass="z-[95]"
      maxWidthClass="max-w-2xl"
    >
      <div className="relative z-[2] flex items-center justify-between border-b border-rule px-6 py-4">
        <div className="flex items-center gap-2">
          <SparkleIcon className="h-4 w-4 text-accent" />
          <h3 className="m-0 font-serif text-[1.3rem] font-normal text-ink">
            {editing ? `Edit ${editing.name}` : "Add Team Member"}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="cursor-pointer border-0 bg-transparent p-1 text-ink-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative z-[2] flex-1 overflow-y-auto px-6 py-5">
        {formError ? (
          <div
            role="alert"
            className="mb-4 rounded-[2px] border border-maroon bg-maroon/10 px-3 py-2 font-mono text-[0.76rem] text-maroon"
          >
            {formError}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Full Name
            </label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.83rem] text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Username
            </label>
            <input
              value={form.username}
              onChange={(e) => set("username", e.target.value)}
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.83rem] text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.83rem] text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              {editing ? "New Password (optional)" : "Password (min 12 chars)"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className="w-full rounded-[2px] border border-rule bg-paper py-2 pr-10 pl-3 font-mono text-[0.83rem] text-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-1 text-ink-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => set("confirmPassword", e.target.value)}
                placeholder={
                  editing ? "Repeat new password" : "Repeat password"
                }
                className="w-full rounded-[2px] border border-rule bg-paper py-2 pr-10 pl-3 font-mono text-[0.83rem] text-ink"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-1 text-ink-muted hover:text-ink"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Access Level
            </label>
            <select
              value={form.roleId}
              disabled={isProtectedAccount}
              onChange={(e) => set("roleId", e.target.value)}
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.83rem] text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {ROLE_LABELS[r.name] ?? r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-[768px]:col-span-2">
            <label className="mb-1 block font-mono text-[0.7rem] uppercase text-ink">
              Profile Photo
            </label>
            <div className="flex gap-2">
              <input
                value={form.profilePhoto}
                onChange={(e) => set("profilePhoto", e.target.value)}
                placeholder="Paste photo link or choose a file"
                className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-2 font-mono text-[0.74rem] text-ink hover:bg-paper-deep">
                <Upload className="h-3.5 w-3.5" />
                <span>Choose</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onPhotoPick(f);
                  }}
                />
              </label>
            </div>
            {photoPreviewUrl || form.profilePhoto ? (
              <div className="mt-2 flex items-center gap-2.5">
                <img
                  src={photoPreviewUrl || form.profilePhoto}
                  alt="Profile preview"
                  className="h-11 w-11 rounded-full border border-rule object-cover"
                />
                {photoPreviewUrl ? (
                  <span className="font-mono text-[0.68rem] text-forest">
                    Preview ready — uploads on save
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {selectedRole ? (
          <div className="mt-4 rounded-[2px] border border-rule bg-paper-card p-3 font-mono text-[0.74rem] text-ink-soft">
            <strong>What this role can do:</strong> {selectedRole.description}
          </div>
        ) : null}

        <label
          className={`mt-4 inline-flex items-center gap-2 font-mono text-[0.8rem] text-ink ${
            isProtectedAccount
              ? "cursor-not-allowed opacity-70"
              : "cursor-pointer"
          }`}
        >
          <input
            type="checkbox"
            checked={isProtectedAccount ? true : form.isActive}
            disabled={isProtectedAccount}
            onChange={(e) => set("isActive", e.target.checked)}
          />
          Allow this person to sign in
        </label>
        {isProtectedAccount ? (
          <p className="mt-1.5 mb-0 font-mono text-[0.7rem] text-ink-muted">
            Your active account and the primary Owner account cannot be paused
            or downgraded.
          </p>
        ) : null}
      </div>

      <div className="relative z-[2] flex justify-end gap-3 border-t border-rule bg-paper-card px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-[2px] border border-rule bg-paper px-4 py-2 font-mono text-[0.78rem] text-ink hover:bg-paper-deep"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="cursor-pointer rounded-[2px] border border-ink bg-ink px-4 py-2 font-mono text-[0.78rem] text-paper hover:opacity-90"
        >
          Save Team Member
        </button>
      </div>
    </AnimatedModal>
  );
}
