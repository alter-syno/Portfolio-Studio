"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SocialIcon } from "@/UI/Decorations/Icons";
import { Tooltip } from "@/UI/Common/Tooltip";
import { SITE_PROFILE, SOCIAL_LINKS } from "@/Data";

function getFooterMeta(pathname: string) {
  if (pathname.startsWith("/about")) {
    return {
      text: "Bio / Experience / Education · ",
      linkLabel: "Download CV ↓",
      linkHref: SITE_PROFILE.cvUrl,
      downloadName: "Jhon-Ladines-CV.pdf",
    };
  }
  if (pathname.startsWith("/nextup")) {
    return {
      text: "Next Up / January 2027 · Rust & Go",
    };
  }
  if (pathname.startsWith("/tech-stack")) {
    return {
      text: "Languages / Frameworks / Cloud / AI",
    };
  }
  if (pathname.startsWith("/projects")) {
    return {
      text: "Hardware / Systems / Open Source · ",
      linkLabel: "View all on GitHub ↗",
      linkHref: SITE_PROFILE.githubUrl,
    };
  }
  if (pathname.startsWith("/content")) {
    return {
      text: "Articles / Demos / Tutorials · ",
      linkLabel: "See all on the blog ↗",
      linkHref: SITE_PROFILE.blogUrl,
    };
  }
  return {
    text: `© ${new Date().getFullYear()} ${SITE_PROFILE.fullName} · Agentic AI / Full Stack / Open Source`,
  };
}

export function Footer() {
  const pathname = usePathname();
  const meta = getFooterMeta(pathname);
  const footerRef = useRef<HTMLElement>(null);
  const ridgesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const ridges = ridgesRef.current;
    if (!footer || !ridges) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      footer.style.setProperty("--footer-reveal", "1");
      footer.dataset.revealed = "true";
      return;
    }

    let rafId = 0;

    const updateReveal = () => {
      rafId = 0;
      const ridgesRect = ridges.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const ridgesVisible = vh - ridgesRect.top;
      const startPx = 16;
      const ridgeSpan = Math.max(
        90,
        Math.min(ridgesRect.height * 0.85, vh * 0.42)
      );

      let raw = (ridgesVisible - startPx) / ridgeSpan;

      const docHeight = document.documentElement.scrollHeight;
      const remainingScroll = docHeight - (window.scrollY + vh);
      if (remainingScroll <= 4 && ridgesVisible > 0) {
        raw = 1;
      }

      const clamped = Math.min(1, Math.max(0, raw));
      const eased = 1 - Math.pow(1 - clamped, 2.2);
      footer.style.setProperty("--footer-reveal", eased.toFixed(4));
      footer.dataset.revealed = eased > 0.15 ? "true" : "false";
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateReveal);
      }
    };

    updateReveal();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    const ridgeImg = ridges.querySelector("img");
    ridgeImg?.addEventListener("load", scheduleUpdate);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      ridgeImg?.removeEventListener("load", scheduleUpdate);
    };
  }, [pathname]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="site-footer relative mt-[100px] overflow-x-clip overflow-y-clip min-[861px]:mt-[150px]"
    >
      <div className="mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)]">
        <div className="footer-top relative z-[2] grid grid-cols-1 items-end gap-7 pb-6 min-[861px]:grid-cols-[1.3fr_1fr] min-[861px]:gap-x-[60px] min-[861px]:gap-y-10 min-[861px]:pb-9">
          <div>
            <Link
              href="/contact"
              className="group inline-flex items-baseline gap-4 font-display text-[clamp(4rem,11vw,9.5rem)] leading-[0.92] font-normal tracking-[-0.035em] text-ink transition-colors duration-300 ease-[var(--ease)] hover:text-accent"
            >
              <span>
                Let&apos;s <em className="font-serif italic">talk.</em>
              </span>
              <span
                className="transition-transform duration-500 ease-[var(--ease)] group-hover:translate-x-3.5"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
            <p className="mt-[22px] mb-[18px] max-w-[34rem] leading-[1.75] text-ink-soft">
              {SITE_PROFILE.footerSubtext}
            </p>
            <a
              href={`mailto:${SITE_PROFILE.email}`}
              className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
            >
              {SITE_PROFILE.email} ↗
            </a>
          </div>

          <div className="flex flex-col items-start gap-6 min-[861px]:items-end">
            <nav
              className="flex flex-wrap gap-x-[30px] gap-y-3"
              aria-label="Footer"
            >
              <Link
                href="/tech-stack"
                className="font-serif text-[1.3rem] text-ink transition-colors duration-200 hover:text-accent"
              >
                tech stack
              </Link>
              <Link
                href="/projects"
                className="font-serif text-[1.3rem] text-ink transition-colors duration-200 hover:text-accent"
              >
                projects
              </Link>
              <Link
                href="/content"
                className="font-serif text-[1.3rem] text-ink transition-colors duration-200 hover:text-accent"
              >
                content
              </Link>
            </nav>

            <div
              className="flex items-center gap-[18px]"
              aria-label="Social links"
            >
              {SOCIAL_LINKS.map((item) => (
                <Tooltip key={item.name} content={item.name}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className="inline-flex text-ink transition-all duration-200 hover:-translate-y-0.5 hover:text-accent [&>svg]:h-5 [&>svg]:w-5"
                  >
                    <SocialIcon name={item.icon} />
                  </a>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        ref={ridgesRef}
        className="footer-ridges-wrap pointer-events-none relative z-[3] -mb-px w-full select-none overflow-hidden leading-none"
        aria-hidden="true"
      >
        <img
          src="/images/footer-mountains.webp"
          alt=""
          width={2048}
          height={665}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block h-auto w-full"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent via-footer-ink/65 to-footer-ink min-[861px]:h-24" />
      </div>

      <div className="relative z-[4] bg-footer-ink pt-4 pb-6 text-[0.72rem] text-paper-footer">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-8 h-8 bg-gradient-to-b from-transparent to-footer-ink"
        />
        <div className="mx-auto flex w-full max-w-[var(--maxw)] flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-[var(--gutter)]">
          <span>
            {meta.text}
            {meta.linkLabel && meta.linkHref ? (
              <a
                href={meta.linkHref}
                download={
                  "downloadName" in meta ? meta.downloadName : undefined
                }
                target={"downloadName" in meta ? undefined : "_blank"}
                rel={"downloadName" in meta ? undefined : "noopener noreferrer"}
                className="underline decoration-1 underline-offset-[3px] hover:text-paper"
              >
                {meta.linkLabel}
              </a>
            ) : null}
          </span>
          <span>
            Built with Next.js &amp; Rust · Powered by{" "}
            <a
              href="https://fabermcp.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-1 underline-offset-[3px] hover:text-paper"
            >
              Faber MCP
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
