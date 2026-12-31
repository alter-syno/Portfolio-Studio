"use client";

import type { RecentVisit } from "@/UI/Admin/Analytics/AnalyticsTypes";

interface RecentVisitsTableProps {
  visits: RecentVisit[];
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}

export function RecentVisitsTable({
  visits,
  page,
  pageSize,
  onPageChange,
}: RecentVisitsTableProps) {
  const totalVisits = visits.length;
  const totalPages = Math.max(1, Math.ceil(totalVisits / pageSize));
  const pagedVisits = visits.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2">
        <h3 className="m-0 font-serif text-[1.12rem] font-normal text-ink">
          Recent Visits &amp; Visitor IPs
        </h3>
        <span className="font-mono text-[0.72rem] text-ink-muted">
          Showing {pagedVisits.length} of {totalVisits} recent visits
        </span>
      </div>

      {pagedVisits.length === 0 ? (
        <p className="m-0 py-6 text-center font-mono text-[0.78rem] text-ink-muted">
          No visits recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[0.75rem]">
            <thead>
              <tr className="border-b border-rule text-[0.66rem] uppercase tracking-[0.06em] text-ink-muted">
                <th className="py-2 pr-3 font-normal">Page</th>
                <th className="py-2 pr-3 font-normal">Visitor IP</th>
                <th className="py-2 pr-3 font-normal">Location</th>
                <th className="py-2 pr-3 font-normal">Device / Browser</th>
                <th className="py-2 pr-3 font-normal">Source</th>
                <th className="py-2 text-right font-normal">Time</th>
              </tr>
            </thead>
            <tbody>
              {pagedVisits.map((v) => (
                <tr key={v.id} className="border-b border-rule/60">
                  <td className="py-2.5 pr-3 text-ink">
                    <span className="mr-1.5">{v.path}</span>
                    <span
                      className={`rounded-[2px] border px-1 py-0.5 text-[0.6rem] uppercase ${
                        v.pageGroup === "admin"
                          ? "border-maroon/40 text-maroon"
                          : "border-forest/40 text-forest"
                      }`}
                    >
                      {v.pageGroup}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-ink-soft">{v.visitorIp}</td>
                  <td className="py-2.5 pr-3 text-ink-soft">{v.country}</td>
                  <td className="py-2.5 pr-3 text-ink-soft">
                    {v.deviceType} · {v.browser} ({v.os})
                  </td>
                  <td className="py-2.5 pr-3 text-ink-soft">
                    {v.referrerDomain}
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap text-ink-muted">
                    {new Date(v.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-between font-mono text-[0.74rem] text-ink-soft">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="cursor-pointer rounded-[2px] border border-rule bg-paper px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              className="cursor-pointer rounded-[2px] border border-rule bg-paper px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
