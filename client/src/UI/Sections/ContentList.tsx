"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTENT_ITEMS } from "@/Data";
import type { ContentItem } from "@/Types/Portfolio";

interface ContentListProps {
  limit?: number;
  items?: ContentItem[];
}

export function ContentList({
  limit,
  items = CONTENT_ITEMS,
}: ContentListProps) {
  const [filter, setFilter] = useState<"all" | "article" | "video">("all");

  const articlesCount = items.filter((c) => c.kind === "article").length;
  const videosCount = items.filter((c) => c.kind === "video").length;

  const filtered =
    filter === "all" ? items : items.filter((c) => c.kind === filter);

  const visible = limit ? filtered.slice(0, limit) : filtered;

  const tabClass = (active: boolean) =>
    `relative cursor-pointer border-0 bg-transparent pb-2 font-mono text-[0.8rem] tracking-[0.04em] transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:bg-ink after:transition-transform after:duration-300 after:ease-[var(--ease)] hover:text-ink ${
      active ? "text-ink after:scale-x-100" : "text-ink-muted after:scale-x-0"
    }`;

  return (
    <div>
      <div
        className="mb-[18px] flex items-center gap-6"
        role="tablist"
        aria-label="Filter content"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={tabClass(filter === "all")}
          onClick={() => setFilter("all")}
        >
          all
          <sup className="ml-[3px] text-[0.62rem]">{items.length}</sup>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "article"}
          className={tabClass(filter === "article")}
          onClick={() => setFilter("article")}
        >
          articles<sup className="ml-[3px] text-[0.62rem]">{articlesCount}</sup>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "video"}
          className={tabClass(filter === "video")}
          onClick={() => setFilter("video")}
        >
          videos<sup className="ml-[3px] text-[0.62rem]">{videosCount}</sup>
        </button>
      </div>

      <ul className="relative z-[2] m-0 list-none border-t border-rule p-0">
        {visible.map((item, idx) => {
          const serial = String(idx + 1).padStart(2, "0");
          const isInternal = item.url.startsWith("/");
          const rowClass =
            "content-row grid grid-cols-[minmax(0,1fr)_20px] items-start gap-x-3 gap-y-2 py-[18px] pr-2 pl-1 transition-[padding-left,background-color] duration-300 ease-[var(--ease)] group-hover:bg-paper-hover group-hover:pl-[22px] min-[861px]:grid-cols-[150px_1fr_minmax(130px,0.3fr)_28px] min-[861px]:items-center min-[861px]:gap-5 min-[861px]:py-[22px]";
          const rowContent = (
            <>
              <div className="col-start-1 row-start-1 flex flex-row flex-wrap items-baseline gap-x-3 gap-y-1.5 min-[861px]:col-auto min-[861px]:row-auto min-[861px]:flex-col min-[861px]:gap-1">
                <span className="font-display text-[1.2rem] leading-none text-[var(--tone,var(--forest))] min-[861px]:text-[1.5rem]">
                  {serial}
                </span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                  {item.kind}
                </span>
                <span className="text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted">
                  {item.date}
                </span>
              </div>

              <div className="col-span-2 row-start-2 min-[861px]:col-span-1 min-[861px]:row-auto">
                <h3 className="m-0 font-serif text-[1.12rem] leading-[1.15] font-normal text-ink transition-colors duration-200 group-hover:italic min-[861px]:text-[clamp(1.3rem,2vw,1.7rem)]">
                  {item.title}
                </h3>
                <p className="mt-2 mb-0 line-clamp-2 text-[0.85rem] leading-[1.55] text-ink-soft">
                  {item.description}
                </p>
              </div>

              <div className="col-span-2 row-start-3 flex flex-col items-start gap-[3px] text-left text-[0.8rem] text-ink-soft min-[861px]:col-span-1 min-[861px]:row-auto min-[861px]:items-end min-[861px]:text-right">
                <span>{item.host}</span>
              </div>

              <span
                className="col-start-2 row-start-1 text-right font-mono text-[1.1rem] text-ink-muted transition-all duration-300 ease-[var(--ease)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:rotate-8 group-hover:text-ink min-[861px]:col-auto min-[861px]:row-auto"
                aria-hidden="true"
              >
                {isInternal ? "→" : "↗"}
              </span>

              <img
                src={item.thumbnail}
                alt={`${item.title} — ${item.host} ${item.kind} by Jhon Ladines, Agentic AI Developer`}
                className="content-mobile-thumb col-span-2 row-start-4 mt-1.5 block aspect-video w-full border border-rule object-cover min-[861px]:hidden"
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </>
          );

          return (
            <li
              key={item.id}
              className={`index-item group relative border-b border-rule tone-${item.tone}`}
            >
              {isInternal ? (
                <Link href={item.url} className={rowClass}>
                  {rowContent}
                </Link>
              ) : (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClass}
                >
                  {rowContent}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
