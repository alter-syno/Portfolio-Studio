"use client";

import type { GitHubContributionWeek } from "@/Infrastructure/Analytics/GitHubStatsService";
import { Tooltip } from "@/UI/Common/Tooltip";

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

const MOBILE_WEEKS_COUNT = 20;

function formatDateLabel(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${MONTHS[monthIdx] ?? parts[1]} ${day}, ${parts[0]}`;
}

function buildMonthMarkers(
  weeks: GitHubContributionWeek[],
  minGap: number
): { weekIndex: number; label: string }[] {
  const markers: { weekIndex: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, idx) => {
    const firstDay = week.days[0];
    if (!firstDay) return;
    const monthIdx = Number(firstDay.date.split("-")[1]) - 1;
    if (monthIdx !== lastMonth && monthIdx >= 0 && monthIdx < 12) {
      if (
        markers.length === 0 ||
        idx - markers[markers.length - 1].weekIndex >= minGap
      ) {
        markers.push({ weekIndex: idx, label: MONTHS[monthIdx] });
      }
      lastMonth = monthIdx;
    }
  });
  return markers;
}

function ContributionMatrix({
  weeks,
  total,
  minMonthGap,
  showDayLabels,
}: {
  weeks: GitHubContributionWeek[];
  total: number;
  minMonthGap: number;
  showDayLabels: boolean;
}) {
  const monthMarkers = buildMonthMarkers(weeks, minMonthGap);
  const weekCount = weeks.length;

  return (
    <div className="w-full space-y-1.5">
      <div
        className={`relative h-4 font-mono text-[0.62rem] text-ink-muted ${
          showDayLabels ? "ml-7" : ""
        }`}
      >
        {monthMarkers.map((m) => (
          <span
            key={`${m.label}-${m.weekIndex}`}
            className="absolute top-0"
            style={{ left: `${(m.weekIndex / weekCount) * 100}%` }}
          >
            {m.label}
          </span>
        ))}
      </div>

      <div className="flex w-full items-stretch gap-2">
        {showDayLabels ? (
          <div className="grid w-5 shrink-0 grid-rows-7 items-center gap-[3px] font-mono text-[0.58rem] leading-none text-ink-muted">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
        ) : null}

        <div
          className="grid w-full min-w-0 flex-1 gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${weekCount}, minmax(0, 1fr))`,
          }}
          role="img"
          aria-label={`${total} GitHub contributions in the past year`}
        >
          {weeks.map((week, wIdx) => {
            const align =
              wIdx < 4 ? "start" : wIdx > weekCount - 5 ? "end" : "center";
            return (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                {week.days.map((day) => (
                  <Tooltip
                    key={day.date}
                    align={align}
                    className="block w-full"
                    content={
                      <span>
                        <strong>
                          {day.count}{" "}
                          {day.count === 1 ? "contribution" : "contributions"}
                        </strong>{" "}
                        <span className="text-paper/75">
                          on {formatDateLabel(day.date)}
                        </span>
                      </span>
                    }
                  >
                    <span
                      tabIndex={0}
                      className={`block aspect-square w-full rounded-[2px] border transition-transform duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none ${LEVEL_CLASSES[day.level]}`}
                    />
                  </Tooltip>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GitHubContributionGrid({
  weeks,
  total,
}: {
  weeks: GitHubContributionWeek[];
  total: number;
}) {
  if (weeks.length === 0) return null;

  const mobileWeeks = weeks.slice(-MOBILE_WEEKS_COUNT);

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card p-4 min-[640px]:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 font-serif text-[1.12rem] font-normal text-ink">
            Coding Contributions
          </h3>
          <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
            <span className="min-[768px]:hidden">
              {total.toLocaleString()} in the past year · recent{" "}
              {mobileWeeks.length} weeks
            </span>
            <span className="hidden min-[768px]:inline">
              {total.toLocaleString()} contributions across the past year
            </span>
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

      <div className="min-[768px]:hidden">
        <ContributionMatrix
          weeks={mobileWeeks}
          total={total}
          minMonthGap={3}
          showDayLabels={false}
        />
      </div>

      <div className="hidden min-[768px]:block">
        <ContributionMatrix
          weeks={weeks}
          total={total}
          minMonthGap={3}
          showDayLabels
        />
      </div>
    </div>
  );
}
