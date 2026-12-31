"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

const SESSION_KEY = "jl_analytics_sid";

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `${Date.now().toString(36)}`;
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; at: number } | null>(null);
  const enteredAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!pathname) return;

    const now = Date.now();
    const last = lastTrackedRef.current;
    if (last && last.path === pathname && now - last.at < 1500) {
      return;
    }

    const prevDuration = last
      ? Math.min(3_600_000, Math.max(0, now - enteredAtRef.current))
      : 0;
    lastTrackedRef.current = { path: pathname, at: now };
    enteredAtRef.current = now;

    const payload = JSON.stringify({
      path: pathname,
      referrer: typeof document !== "undefined" ? document.referrer || "" : "",
      screenSize:
        typeof window !== "undefined"
          ? `${window.innerWidth}x${window.innerHeight}`
          : "",
      sessionId: getOrCreateSessionId(),
      durationMs: prevDuration,
    });

    void fetch(PUBLIC_API_ROUTES.analyticsCollect, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
