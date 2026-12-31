"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { useToast } from "@/UI/Common/ToastProvider";
import { AdminTableSkeleton } from "@/UI/Skeletons/AdminSkeletons";

interface ActivityEntry {
  id: string;
  adminUsername: string;
  adminRole: string;
  action: string;
  resource: string;
  summary: string;
  createdAt: string;
}

const PAGE_SIZE = 8;

export function ActivityLogsPanel() {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<ActivityEntry[]>([]);
  const [page, setPage] = useState(1);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(ADMIN_CLIENT_ROUTES.apiAuditLogs, {
        cache: "no-store",
      });
      const payload = (await res.json()) as {
        data?: ActivityEntry[];
        error?: string;
      };
      if (!res.ok) {
        pushToast("error", payload.error || "Could not load activity log.");
        return;
      }
      setLogs(Array.isArray(payload.data) ? payload.data : []);
    } catch {
      pushToast("error", "Could not reach server for activity log.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageLogs = logs.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="fade-up space-y-4" style={{ ["--step" as string]: 1 }}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card/95 px-4 py-3">
        <div>
          <h2 className="m-0 font-serif text-[1.35rem] leading-tight font-normal text-ink">
            Activity Log
          </h2>
          <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
            Recent changes made by your team · {logs.length} recorded actions
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadLogs()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.74rem] text-ink hover:border-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <div className="rounded-[2px] border border-rule bg-paper-card/95 p-8 text-center font-mono text-[0.82rem] text-ink-muted">
          No activity recorded yet. Changes you save or delete will appear here.
        </div>
      ) : (
        <div className="rounded-[2px] border border-rule bg-paper-card/95">
          <div className="divide-y divide-rule">
            {pageLogs.map((log) => (
              <div
                key={log.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-2.5"
              >
                <span className="rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[0.66rem] uppercase text-ink">
                  {log.action}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-serif text-[0.98rem] text-ink">
                    {log.summary}
                  </div>
                  <div className="font-mono text-[0.7rem] text-ink-muted">
                    by @{log.adminUsername} · {log.resource}
                  </div>
                </div>
                <span className="whitespace-nowrap font-mono text-[0.68rem] text-ink-muted">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-rule bg-paper-deep/50 px-4 py-2 font-mono text-[0.72rem] text-ink-soft">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
