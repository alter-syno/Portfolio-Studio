"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { SocialIcon, SparkleIcon } from "@/UI/Decorations/Icons";
import { LoginInputSchema } from "@/Validators/AuthValidator";
import { useToast } from "@/UI/Common/ToastProvider";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [githubSubmitting, setGithubSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
    form?: string;
  }>({});

  const [dismissedUrlError, setDismissedUrlError] = useState(false);
  const urlError = dismissedUrlError ? null : searchParams.get("error");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setDismissedUrlError(true);
    setFieldErrors({});

    const parsed = LoginInputSchema.safeParse({ identifier, password });
    if (!parsed.success) {
      const nextErrors: { identifier?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "identifier") nextErrors.identifier = issue.message;
        if (key === "password") nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      pushToast("error", "Please fix the highlighted login fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        identifier: parsed.data.identifier,
        password: parsed.data.password,
        redirect: false,
      });

      if (!res || res.error) {
        const msg =
          "Invalid username/email or password, or account is inactive.";
        setFieldErrors({ form: msg });
        pushToast("error", msg);
        return;
      }

      pushToast("success", "Signed in to Admin Studio.");
      router.push(ADMIN_CLIENT_ROUTES.dashboard);
      router.refresh();
    } catch {
      const msg = "Unable to complete sign in. Please try again.";
      setFieldErrors({ form: msg });
      pushToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleSubmitting(true);
    await signIn("google", { callbackUrl: ADMIN_CLIENT_ROUTES.dashboard });
  }

  async function handleGithubSignIn() {
    setGithubSubmitting(true);
    await signIn("github", { callbackUrl: ADMIN_CLIENT_ROUTES.dashboard });
  }

  return (
    <div
      className="fade-up relative mx-auto my-12 w-full max-w-md rounded-[2px] border border-ink bg-paper-card p-8 shadow-[8px_10px_0_var(--ink)]"
      style={{ ["--step" as string]: 0 }}
    >
      <SparkleIcon className="hero-sparkle pointer-events-none absolute -top-4 -right-4 h-7 w-7 text-accent" />
      <div
        className="fade-up mb-6 border-b border-rule pb-5"
        style={{ ["--step" as string]: 1 }}
      >
        <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-accent" />
          <span>RESTRICTED ADMIN STUDIO</span>
        </div>
        <h1 className="mt-2 mb-1 font-display text-[2.4rem] leading-none font-normal text-ink">
          Admin <em className="font-serif italic">Sign In</em>
        </h1>
        <p className="m-0 font-mono text-[0.8rem] text-ink-soft">
          Authorized administrators only. Sign in with your username or email.
        </p>
      </div>

      {urlError === "UnauthorizedAdmin" ? (
        <div
          role="alert"
          className="mb-4 rounded-[2px] border border-maroon bg-maroon/10 px-3.5 py-2.5 font-mono text-[0.78rem] text-maroon"
        >
          Your Google or GitHub account is not registered as an active
          administrator.
        </div>
      ) : null}

      {fieldErrors.form ? (
        <div
          role="alert"
          className="mb-4 rounded-[2px] border border-maroon bg-maroon/10 px-3.5 py-2.5 font-mono text-[0.78rem] text-maroon"
        >
          {fieldErrors.form}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="fade-up space-y-4"
        style={{ ["--step" as string]: 2 }}
      >
        <div>
          <label
            htmlFor="admin-identifier"
            className="mb-1.5 block font-mono text-[0.74rem] uppercase tracking-[0.08em] text-ink"
          >
            Username or Email
          </label>
          <input
            id="admin-identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="jhon or contact@jhonladines.top"
            className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-[0.86rem] text-ink outline-none transition-colors focus:border-ink"
          />
          {fieldErrors.identifier ? (
            <p className="mt-1 mb-0 font-mono text-[0.74rem] text-maroon">
              {fieldErrors.identifier}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block font-mono text-[0.74rem] uppercase tracking-[0.08em] text-ink"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-[2px] border border-rule bg-paper py-2.5 pr-11 pl-3.5 font-mono text-[0.86rem] text-ink outline-none transition-colors focus:border-ink"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-1 text-ink-muted transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="mt-1 mb-0 font-mono text-[0.74rem] text-maroon">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-ink bg-ink px-4 py-2.5 font-mono text-[0.84rem] text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Lock className="h-4 w-4" />
          <span>{submitting ? "Verifying credentials..." : "Sign in"}</span>
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-rule" />
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          OR
        </span>
        <div className="h-px flex-1 bg-rule" />
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleSubmitting || githubSubmitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] border border-ink bg-paper px-4 py-2.5 font-mono text-[0.84rem] text-ink transition-colors hover:bg-paper-deep disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.29a12 12 0 0 0 0 10.74l3.99-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.99 3.09c.95-2.85 3.6-4.97 6.72-4.97Z"
            />
          </svg>
          <span>
            {googleSubmitting
              ? "Redirecting to Google..."
              : "Continue with Google"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleGithubSignIn}
          disabled={googleSubmitting || githubSubmitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] border border-ink bg-paper px-4 py-2.5 font-mono text-[0.84rem] text-ink transition-colors hover:bg-paper-deep disabled:opacity-50"
        >
          <span className="inline-flex h-4 w-4 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">
            <SocialIcon name="github" />
          </span>
          <span>
            {githubSubmitting
              ? "Redirecting to GitHub..."
              : "Continue with GitHub"}
          </span>
        </button>
      </div>
    </div>
  );
}
