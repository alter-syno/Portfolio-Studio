"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Clock, Send } from "lucide-react";
import { ContactMessageSchema } from "@/Validators/ContactValidator";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { ContactSuccessCard } from "@/UI/Sections/ContactSuccessCard";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const presetSubject = params.get("subject");
    if (presetSubject) {
      setSubject(presetSubject.slice(0, 140));
    }
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const id = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSeconds]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (cooldownSeconds > 0) return;
    setFieldErrors({});
    setServerError(null);

    const parsed = ContactMessageSchema.safeParse({
      name,
      email,
      subject,
      message,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setConfirmOpen(true);
  }

  async function confirmSend() {
    setSending(true);
    setServerError(null);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.contact, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website,
          startedAt: startedAtRef.current,
        }),
      });
      const payload = (await res.json()) as {
        message?: string;
        error?: string;
        retryAfterSeconds?: number;
      };
      if (!res.ok) {
        const retryHeader = Number(res.headers.get("Retry-After") || 0);
        const retrySec =
          typeof payload.retryAfterSeconds === "number" &&
          payload.retryAfterSeconds > 0
            ? payload.retryAfterSeconds
            : retryHeader > 0
              ? retryHeader
              : 0;
        if (res.status === 429 && retrySec > 0) {
          setCooldownSeconds(retrySec);
        }
        setServerError(
          payload.error || "Could not send your message. Please try again."
        );
        setConfirmOpen(false);
        return;
      }
      setSuccessMsg(
        payload.message ||
          "Message sent! A confirmation email has been sent to your inbox."
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      startedAtRef.current = Date.now();
      setConfirmOpen(false);
    } catch {
      setServerError("Network error while sending. Please try again.");
      setConfirmOpen(false);
    } finally {
      setSending(false);
    }
  }

  if (successMsg) {
    return (
      <ContactSuccessCard
        message={successMsg}
        onReset={() => {
          startedAtRef.current = Date.now();
          setSuccessMsg(null);
        }}
      />
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="fade-up space-y-5 rounded-[2px] border border-ink bg-paper-card p-6 shadow-[8px_10px_0_var(--ink)] min-[768px]:p-8"
        style={{ ["--step" as string]: 2 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[2px] border border-maroon bg-maroon/10 px-3.5 py-2.5 font-mono text-[0.78rem] text-maroon"
          >
            {cooldownSeconds > 0 ? (
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            ) : null}
            <span>
              {serverError}
              {cooldownSeconds > 0 ? ` (${cooldownSeconds}s)` : ""}
            </span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.08em] text-ink"
            >
              Your Name
            </label>
            <input
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-[0.85rem] text-ink outline-none focus:border-ink"
            />
            {fieldErrors.name ? (
              <p className="mt-1 mb-0 font-mono text-[0.72rem] text-maroon">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.08em] text-ink"
            >
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-[0.85rem] text-ink outline-none focus:border-ink"
            />
            {fieldErrors.email ? (
              <p className="mt-1 mb-0 font-mono text-[0.72rem] text-maroon">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.08em] text-ink"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Freelance AI project, MCP server, or collaboration"
            className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-[0.85rem] text-ink outline-none focus:border-ink"
          />
          {fieldErrors.subject ? (
            <p className="mt-1 mb-0 font-mono text-[0.72rem] text-maroon">
              {fieldErrors.subject}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.08em] text-ink"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about your project, timeline, or question..."
            className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-[0.85rem] leading-relaxed text-ink outline-none focus:border-ink"
          />
          {fieldErrors.message ? (
            <p className="mt-1 mb-0 font-mono text-[0.72rem] text-maroon">
              {fieldErrors.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <span className="font-mono text-[0.74rem] text-ink-muted">
            Sent directly to contact@jhonladines.top
          </span>
          <button
            type="submit"
            disabled={sending || cooldownSeconds > 0}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-ink bg-ink px-5 py-2.5 font-mono text-[0.84rem] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldownSeconds > 0 ? (
              <>
                <Clock className="h-4 w-4" />
                <span>Wait {cooldownSeconds}s</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Send Message</span>
              </>
            )}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Send this message?"
        description={`Your message will be delivered to contact@jhonladines.top and a confirmation email will be sent to ${email}.`}
        confirmLabel="Yes, send message"
        cancelLabel="Review again"
        busy={sending}
        onConfirm={() => void confirmSend()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
