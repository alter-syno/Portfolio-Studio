"use client";

import { useState } from "react";
import { TECH_STACK } from "@/Data";
import type { TechStackGroup } from "@/Types/Portfolio";

interface TechStackListProps {
  groups?: TechStackGroup[];
}

export function TechStackList({ groups = TECH_STACK }: TechStackListProps) {
  const [filter, setFilter] = useState<"all" | "core" | "ai-infra">("all");

  const coreGroups = groups.filter((g) => g.group === "core");
  const aiInfraGroups = groups.filter((g) => g.group === "ai-infra");

  const totalCount = groups.reduce((sum, g) => sum + g.items.length, 0);
  const coreCount = coreGroups.reduce((sum, g) => sum + g.items.length, 0);
  const aiInfraCount = aiInfraGroups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  const visibleGroups =
    filter === "all" ? groups : filter === "core" ? coreGroups : aiInfraGroups;

  const tabClass = (active: boolean) =>
    `relative cursor-pointer border-0 bg-transparent pb-2 font-mono text-[0.8rem] tracking-[0.04em] transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:bg-ink after:transition-transform after:duration-300 after:ease-[var(--ease)] hover:text-ink ${
      active ? "text-ink after:scale-x-100" : "text-ink-muted after:scale-x-0"
    }`;

  return (
    <div>
      <div
        className="mb-[18px] flex items-center gap-6"
        role="tablist"
        aria-label="Filter tech stack"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={tabClass(filter === "all")}
          onClick={() => setFilter("all")}
        >
          all<sup className="ml-[3px] text-[0.62rem]">{totalCount}</sup>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "core"}
          className={tabClass(filter === "core")}
          onClick={() => setFilter("core")}
        >
          core stack<sup className="ml-[3px] text-[0.62rem]">{coreCount}</sup>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "ai-infra"}
          className={tabClass(filter === "ai-infra")}
          onClick={() => setFilter("ai-infra")}
        >
          ai &amp; infra
          <sup className="ml-[3px] text-[0.62rem]">{aiInfraCount}</sup>
        </button>
      </div>

      <ul className="relative z-[2] m-0 list-none border-t border-rule p-0">
        {visibleGroups.map((group, idx) => {
          const serial = String(idx + 1).padStart(2, "0");
          return (
            <li
              key={group.id}
              className={`index-item group relative border-b border-rule tone-${group.tone}`}
            >
              <div className="grid grid-cols-1 items-start gap-2.5 py-[18px] pr-2 pl-1 transition-[padding-left,background-color] duration-300 ease-[var(--ease)] group-hover:bg-paper-hover group-hover:pl-[22px] min-[861px]:grid-cols-[130px_1fr_minmax(110px,0.25fr)] min-[861px]:gap-5 min-[861px]:py-[22px]">
                <div className="flex flex-row items-baseline gap-2.5 min-[861px]:flex-col min-[861px]:gap-1">
                  <span className="font-display text-[1.2rem] leading-none text-[var(--tone,var(--forest))] min-[861px]:text-[1.5rem]">
                    {serial}
                  </span>
                  <span className="text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted">
                    {group.since}
                  </span>
                </div>

                <div>
                  <h3 className="m-0 font-serif text-[1.12rem] leading-[1.22] font-normal text-ink transition-colors duration-200 group-hover:italic min-[861px]:text-[1.3rem]">
                    {group.category}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center rounded-[2px] border border-rule bg-paper-card px-2.5 py-1 font-mono text-[0.76rem] leading-[1.3] text-ink transition-colors duration-200 group-hover:border-[var(--tone,var(--accent))] group-hover:bg-paper"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-row items-start gap-2.5 text-left text-[0.8rem] text-ink-soft min-[861px]:flex-col min-[861px]:items-end min-[861px]:gap-[3px] min-[861px]:text-right">
                  <span>{group.items.length} tools</span>
                  <span className="text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted">
                    {group.group === "core" ? "core" : "ai & infra"}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
