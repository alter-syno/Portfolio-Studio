"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Clock, PenLine } from "lucide-react";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import { GuestbookFeed } from "@/UI/Sections/GuestbookFeed";
import type { GuestbookEntry } from "@/Types/Portfolio";

const NOTES_PER_PAGE = 6;

export function GuestbookClient() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const startedAtRef = useRef<number>(Date.now());

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbook, {
        cache: "no-store",
      });
      const json = (await res.json()) as { data?: GuestbookEntry[] };
      setEntries(Array.isArray(json.data) ? json.data : []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (cooldown > 0 || submitting) return;
    setError(null);
    setSuccess(null);

    const parsed = GuestbookSubmissionSchema.safeParse({
      name,
      handle,
      website,
      message,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your note.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          company,
          startedAt: startedAtRef.current,
        }),
      });
      const json = (await res.json()) as {
        data?: GuestbookEntry;
        message?: string;
        error?: string;
        retryAfterSeconds?: number;
      };
      if (!res.ok) {
        if (res.status === 429 && json.retryAfterSeconds) {
          setCooldown(json.retryAfterSeconds);
        }
        setError(json.error || "Could not post your note. Please try again.");
        return;
      }

      if (json.data) {
        setEntries((prev) => [json.data!, ...prev]);
        setPage(1);
      } else {
        await loadEntries();
      }
      setName("");
      setHandle("");
      setWebsite("");
      setMessage("");
      setCompany("");
      startedAtRef.current = Date.now();
      setSuccess(json.message || "Your note has been added to the guestbook!");
    } catch {
      setError("Network error while posting your note. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative z-[2] space-y-10">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-4 rounded-[2px] border border-ink bg-paper-card p-5 shadow-[6px_8px_0_var(--ink)] min-[768px]:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="gb-company">Company</label>
          <input
            id="gb-company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <h2 className="m-0 font-serif text-[1.25rem] font-normal text-ink">
            Leave a note
          </h2>
          <span className="font-mono text-[0.7rem] text-ink-muted">
            {entries.length} {entries.length === 1 ? "entry" : "entries"} signed
          </span>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[2px] border border-maroon bg-maroon/10 px-3 py-2 font-mono text-[0.76rem] text-maroon"
          >
            {cooldown > 0 ? <Clock className="h-3.5 w-3.5 shrink-0" /> : null}
            <span>
              {error}
              {cooldown > 0 ? ` (${cooldown}s)` : ""}
            </span>
          </div>
        ) : null}

        {success ? (
          <div
            role="status"
            className="rounded-[2px] border border-forest bg-forest/10 px-3 py-2 font-mono text-[0.76rem] text-forest"
          >
            {success}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3.5 min-[768px]:grid-cols-3">
          <div>
            <label
              htmlFor="gb-name"
              className="mb-1 block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink"
            >
              Name *
            </label>
            <input
              id="gb-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] text-ink outline-none focus:border-ink"
            />
          </div>

          <div>
            <label
              htmlFor="gb-handle"
              className="mb-1 block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted"
            >
              Handle (optional)
            </label>
            <input
              id="gb-handle"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@github or role"
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] text-ink outline-none focus:border-ink"
            />
          </div>

          <div>
            <label
              htmlFor="gb-website"
              className="mb-1 block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted"
            >
              Website (optional)
            </label>
            <input
              id="gb-website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yoursite.dev"
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] text-ink outline-none focus:border-ink"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="gb-message"
              className="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink"
            >
              Note *
            </label>
            <span className="font-mono text-[0.66rem] text-ink-muted">
              {message.length}/400
            </span>
          </div>
          <textarea
            id="gb-message"
            rows={3}
            maxLength={400}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Say hello, share feedback, or drop what you're building..."
            className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] leading-relaxed text-ink outline-none focus:border-ink"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[0.7rem] text-ink-muted">
            Public note · Keep it kind and spam-free
          </span>
          <button
            type="submit"
            disabled={submitting || cooldown > 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-4 py-2 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PenLine className="h-3.5 w-3.5" />
            <span>
              {submitting
                ? "Signing..."
                : cooldown > 0
                  ? `Wait ${cooldown}s`
                  : "Sign Guestbook"}
            </span>
          </button>
        </div>
      </form>

      <GuestbookFeed
        entries={entries}
        loading={loading}
        page={page}
        pageSize={NOTES_PER_PAGE}
        onPageChange={setPage}
      />
    </div>
  );
}
