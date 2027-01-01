"use client";

import type { GitHubContributionWeek } from "@/Infrastructure/Analytics/GitHubStatsService";

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-paper-deep border-rule/40",
  1: "bg-[#c8d8c4] border-[#b3c8ae]",
  2: "bg-[#8ab08a] border-[#769d76]",
  3: "bg-[#4f7c58] border-[#3f6a47]",
  4: "bg-[#35523e] border-[#263d2d]",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDateLabel(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${MONTHS[monthIdx] ?? parts[1]} ${day}, ${parts[0]}`;
}

export function GitHubContributionGrid({
  weeks,
  total,
}: {
  weeks: GitHubContributionWeek[];
  total: number;
}) {
  if (weeks.length === 0) return null;

  const monthMarkers: { weekIndex: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, idx) => {
    const firstDay = week.days[0];
    if (!firstDay) return;
    const monthIdx = Number(firstDay.date.split("-")[1]) - 1;
    if (monthIdx !== lastMonth && monthIdx >= 0 && monthIdx < 12) {
      if (
        monthMarkers.length === 0 ||
        idx - monthMarkers[monthMarkers.length - 1].weekIndex >= 3
      ) {
        monthMarkers.push({ weekIndex: idx, label: MONTHS[monthIdx] });
      }
      lastMonth = monthIdx;
    }
  });

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 font-serif text-[1.12rem] font-normal text-ink">
            Coding Contributions
          </h3>
          <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
            {total.toLocaleString()} contributions across the past year
          </p>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[0.66rem] text-ink-muted">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`inline-block h-[11px] w-[11px] rounded-[2px] border ${LEVEL_CLASSES[lvl]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1.5">
          <div className="relative ml-8 h-4 font-mono text-[0.64rem] text-ink-muted">
            {monthMarkers.map((m) => (
              <span
                key={`${m.label}-${m.weekIndex}`}
                className="absolute top-0"
                style={{ left: `${m.weekIndex * 14}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-2">
            <div className="grid grid-rows-7 gap-[3px] pt-[1px] font-mono text-[0.6rem] leading-[11px] text-ink-muted">
              <span className="h-[11px]" />
              <span className="h-[11px]">Mon</span>
              <span className="h-[11px]" />
              <span className="h-[11px]">Wed</span>
              <span className="h-[11px]" />
              <span className="h-[11px]">Fri</span>
              <span className="h-[11px]" />
            </div>

            <div
              className="flex gap-[3px]"
              role="img"
              aria-label={`${total} GitHub contributions in the past year`}
            >
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                  {week.days.map((day) => (
                    <span
                      key={day.date}
                      title={`${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${formatDateLabel(day.date)}`}
                      className={`block h-[11px] w-[11px] rounded-[2px] border transition-transform duration-150 hover:scale-125 ${LEVEL_CLASSES[day.level]}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
