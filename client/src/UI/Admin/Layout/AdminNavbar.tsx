"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { PortfolioResourceKey } from "@/Infrastructure/Routes/RouteRegistry";
import { SparkleIcon } from "@/UI/Decorations/Icons";

export type RouteGroupKey =
  | "home"
  | "about"
  | "tech-stack"
  | "projects"
  | "services"
  | "content"
  | "guestbook"
  | "nextup"
  | "analytics"
  | "team";

export interface SubSection {
  key: PortfolioResourceKey;
  label: string;
}

export interface RouteGroup {
  key: RouteGroupKey;
  navLabel: string;
  publicHref?: string;
  sections: SubSection[];
}

export const ROUTE_GROUPS: RouteGroup[] = [
  {
    key: "home",
    navLabel: "home",
    publicHref: "/",
    sections: [
      { key: "profile", label: "Profile" },
      { key: "hero-photos", label: "Hero Photos" },
      { key: "socials", label: "Social Links" },
    ],
  },
  {
    key: "about",
    navLabel: "about me",
    publicHref: "/about",
    sections: [
      { key: "experiences", label: "Work Experience" },
      { key: "education", label: "Education" },
    ],
  },
  {
    key: "tech-stack",
    navLabel: "tech stack",
    publicHref: "/tech-stack",
    sections: [{ key: "tech-stack", label: "Tech Stack" }],
  },
  {
    key: "projects",
    navLabel: "projects",
    publicHref: "/projects",
    sections: [{ key: "projects", label: "Projects" }],
  },
  {
    key: "services",
    navLabel: "services",
    publicHref: "/services",
    sections: [{ key: "services", label: "Services" }],
  },
  {
    key: "content",
    navLabel: "content",
    publicHref: "/content",
    sections: [
      { key: "content", label: "Posts & Videos" },
      { key: "articles", label: "Articles" },
    ],
  },
  {
    key: "guestbook",
    navLabel: "guestbook",
    publicHref: "/guestbook",
    sections: [{ key: "guestbook", label: "Guestbook" }],
  },
  {
    key: "nextup",
    navLabel: "next up",
    publicHref: "/nextup",
    sections: [
      { key: "study-tracks", label: "Learning Tracks" },
      { key: "comparison-rows", label: "Comparisons" },
    ],
  },
];

interface AdminNavbarProps {
  activeRoute: RouteGroupKey;
  publicHref: string;
  canManageAdmins: boolean;
  mobileMenuOpen: boolean;
  onSelectRoute: (routeKey: RouteGroupKey) => void;
  onToggleMobileMenu: () => void;
  onRequestSignOut: () => void;
}

export function AdminNavbar({
  activeRoute,
  publicHref,
  canManageAdmins,
  mobileMenuOpen,
  onSelectRoute,
  onToggleMobileMenu,
  onRequestSignOut,
}: AdminNavbarProps) {
  const navLinkClass = (active: boolean) =>
    `relative cursor-pointer whitespace-nowrap border-0 bg-transparent pb-1 font-serif text-[0.95rem] leading-[1.2] text-ink transition-colors duration-200 hover:text-accent after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 after:ease-[var(--ease)] hover:after:scale-x-100 min-[861px]:text-[1.06rem] ${
      active ? "text-accent after:scale-x-100" : "after:scale-x-0"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper-header py-3 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[var(--maxw)] items-center justify-between gap-4 px-[var(--gutter)] min-[861px]:grid min-[861px]:grid-cols-[auto_minmax(0,1fr)_auto]">
        <button
          type="button"
          onClick={() => onSelectRoute("home")}
          className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left"
          aria-label="Admin Studio home"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center text-accent transition-transform duration-700 ease-[var(--ease)] hover:rotate-90">
            <SparkleIcon />
          </span>
          <span className="font-display text-[1.25rem] tracking-[-0.02em] text-ink">
            Studio
          </span>
        </button>

        <nav
          className="hidden items-center justify-center gap-6 min-[861px]:flex"
          aria-label="Site sections"
        >
          {ROUTE_GROUPS.map((group) => (
            <button
              key={group.key}
              type="button"
              aria-current={activeRoute === group.key ? "page" : undefined}
              onClick={() => onSelectRoute(group.key)}
              className={navLinkClass(activeRoute === group.key)}
            >
              {group.navLabel}
            </button>
          ))}
          <button
            type="button"
            aria-current={activeRoute === "analytics" ? "page" : undefined}
            onClick={() => onSelectRoute("analytics")}
            className={navLinkClass(activeRoute === "analytics")}
          >
            analytics
          </button>
          {canManageAdmins ? (
            <button
              type="button"
              aria-current={activeRoute === "team" ? "page" : undefined}
              onClick={() => onSelectRoute("team")}
              className={navLinkClass(activeRoute === "team")}
            >
              team
            </button>
          ) : null}
        </nav>

        <div className="hidden items-center justify-end gap-5 min-[861px]:flex">
          <Link
            href={publicHref}
            target="_blank"
            className="font-mono text-[0.78rem] text-ink-soft underline decoration-1 underline-offset-[5px] transition-colors hover:text-accent"
          >
            view page ↗
          </Link>

          <button
            type="button"
            onClick={onRequestSignOut}
            className="group inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-mono text-[0.78rem] text-ink transition-colors hover:text-accent"
          >
            <span className="underline decoration-1 underline-offset-[5px]">
              sign out
            </span>
            <span
              className="grid h-[20px] w-[20px] place-items-center rounded-full border-[1.5px] border-ink transition-all duration-300 ease-[var(--ease)] group-hover:scale-110 group-hover:border-accent"
              aria-hidden="true"
            >
              <span className="h-2 w-2 rounded-full bg-ink transition-colors group-hover:bg-accent" />
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.76rem] text-ink min-[861px]:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-rule bg-paper px-[var(--gutter)] py-4 min-[861px]:hidden">
          <nav
            className="grid grid-cols-2 gap-2"
            aria-label="Mobile site sections"
          >
            {ROUTE_GROUPS.map((group) => (
              <button
                key={group.key}
                type="button"
                onClick={() => onSelectRoute(group.key)}
                className={`cursor-pointer rounded-[2px] border px-3 py-2 text-left font-serif text-[0.95rem] ${
                  activeRoute === group.key
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-paper-card text-ink"
                }`}
              >
                {group.navLabel}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onSelectRoute("analytics")}
              className={`cursor-pointer rounded-[2px] border px-3 py-2 text-left font-serif text-[0.95rem] ${
                activeRoute === "analytics"
                  ? "border-ink bg-ink text-paper"
                  : "border-rule bg-paper-card text-ink"
              }`}
            >
              analytics
            </button>
            {canManageAdmins ? (
              <button
                type="button"
                onClick={() => onSelectRoute("team")}
                className={`cursor-pointer rounded-[2px] border px-3 py-2 text-left font-serif text-[0.95rem] ${
                  activeRoute === "team"
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-paper-card text-ink"
                }`}
              >
                team
              </button>
            ) : null}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 font-mono text-[0.78rem]">
            <Link
              href={publicHref}
              target="_blank"
              className="text-ink-soft underline decoration-1 underline-offset-4"
            >
              view page ↗
            </Link>
            <button
              type="button"
              onClick={onRequestSignOut}
              className="cursor-pointer border-0 bg-transparent p-0 font-mono text-[0.78rem] text-maroon underline decoration-1 underline-offset-4"
            >
              sign out
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
