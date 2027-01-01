"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { SITE_PROFILE } from "@/Data";

const PRIMARY_NAV_ITEMS = [
  { label: "home", href: "/" },
  { label: "about me", href: "/about" },
  { label: "tech stack", href: "/tech-stack" },
  { label: "projects", href: "/projects" },
];

const MORE_NAV_ITEMS = [
  { label: "services", href: "/services", mobileOnly: false },
  { label: "content", href: "/content", mobileOnly: false },
  { label: "articles", href: "/articles", mobileOnly: false },
  { label: "guestbook", href: "/guestbook", mobileOnly: false },
  { label: "stats", href: "/stats", mobileOnly: false },
  { label: "next up", href: "/nextup", mobileOnly: false },
  { label: "contact", href: "/contact", mobileOnly: true },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isMoreActive = MORE_NAV_ITEMS.some((item) =>
    pathname.startsWith(item.href)
  );

  const navLinkClass = (active: boolean) =>
    `relative inline-flex items-center whitespace-nowrap py-0.5 font-serif text-[0.78rem] leading-none tracking-[-0.01em] text-ink transition-colors duration-200 hover:text-accent after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 after:ease-[var(--ease)] hover:after:scale-x-100 min-[421px]:text-[clamp(0.76rem,3.1vw,0.92rem)] min-[421px]:tracking-normal min-[861px]:py-1 min-[861px]:text-[1.08rem] ${
      active ? "after:scale-x-100" : "after:scale-x-0"
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[padding,background-color,border-color] duration-300 ease-[var(--ease)] ${
        scrolled
          ? "border-rule bg-paper-header py-[9px] min-[861px]:py-3"
          : "border-transparent py-2.5 min-[421px]:py-3 min-[861px]:py-[22px]"
      }`}
    >
      <div className="mx-auto grid w-full max-w-[var(--maxw)] grid-cols-[auto_minmax(0,1fr)] items-center gap-2 px-[var(--gutter)] min-[421px]:gap-2.5 min-[861px]:grid-cols-[1fr_auto_1fr] min-[861px]:gap-4">
        <Link
          href="/"
          className="inline-flex h-5 w-5 items-center justify-center text-accent transition-transform duration-700 ease-[var(--ease)] hover:rotate-90 hover:scale-110 min-[421px]:h-[22px] min-[421px]:w-[22px] min-[861px]:h-[30px] min-[861px]:w-[30px]"
          aria-label={`${SITE_PROFILE.fullName}, home`}
        >
          <SparkleIcon />
        </Link>

        <nav
          className="flex max-w-full items-center justify-self-end gap-2.5 min-[421px]:gap-[clamp(10px,2.8vw,16px)] min-[861px]:justify-self-center min-[861px]:gap-[clamp(16px,2.6vw,40px)]"
          aria-label="Main"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={navLinkClass(isActive)}
              >
                {item.label}
              </Link>
            );
          })}

          <div ref={moreRef} className="relative flex items-center">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`cursor-pointer gap-1 border-0 bg-transparent px-0 ${navLinkClass(
                isMoreActive || moreOpen
              )}`}
            >
              <span>more</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  moreOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {moreOpen ? (
              <div
                role="menu"
                aria-label="More pages"
                className="modal-panel-enter absolute top-full right-0 z-[60] mt-3 min-w-[165px] rounded-[2px] border border-ink bg-paper p-1.5 shadow-[6px_8px_0_var(--ink)]"
              >
                {MORE_NAV_ITEMS.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                      className={`block rounded-[2px] px-3 py-2 font-serif text-[0.95rem] transition-colors ${
                        item.mobileOnly ? "min-[861px]:hidden" : ""
                      } ${
                        active
                          ? "bg-ink text-paper"
                          : "text-ink hover:bg-paper-deep hover:text-accent"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="header-contact-wrap hidden justify-end min-[861px]:flex">
          <Link
            href="/contact"
            className="group inline-flex items-center gap-2.5 font-mono text-[0.82rem] text-ink transition-colors duration-200 hover:text-accent"
          >
            <span className="underline decoration-1 underline-offset-[5px]">
              contact
            </span>
            <span
              className="grid h-[22px] w-[22px] place-items-center rounded-full border-[1.5px] border-ink transition-all duration-300 ease-[var(--ease)] group-hover:scale-[1.18] group-hover:border-accent"
              aria-hidden="true"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-ink transition-colors duration-200 group-hover:bg-accent" />
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
