import type { Metadata } from "next";
import {
  getGuestbookSession,
  isGitHubGuestbookEnabled,
} from "@/Auth/NextAuthConfig";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { ToastProvider } from "@/UI/Common/ToastProvider";
import { GuestbookClient } from "@/UI/Sections/GuestbookClient";

const GUESTBOOK_DESCRIPTION =
  "Sign Jhon Ladines' digital guestbook—leave a quick hello, share feedback on the portfolio, or drop a link to what you are building.";

export const metadata: Metadata = buildPageMetadata({
  title: "Guestbook",
  ogTitle: "Guestbook — Sign the Book | Jhon Ladines",
  description: GUESTBOOK_DESCRIPTION,
  path: "/guestbook",
  ogImage: "/og/guestbook.png",
  ogAlt: "Guestbook — Leave a note on Jhon Ladines' portfolio",
  iconUrl: "/icons/guestbook.svg?v=1",
  iconType: "image/svg+xml",
  keywords: [
    "Developer Guestbook",
    "Portfolio Guestbook",
    "Community Wall",
    "Jhon Ladines Notes",
  ],
});

export default async function GuestbookPage() {
  const user = await getGuestbookSession();
  const githubEnabled = isGitHubGuestbookEnabled();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Guestbook", path: "/guestbook" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Guestbook — Jhon Ladines",
    description: GUESTBOOK_DESCRIPTION,
    path: "/guestbook",
    ogImage: "/og/guestbook.png",
  });

  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, pageJsonLd]),
        }}
      />
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mx-auto max-w-[1040px]">
        <div className="mt-[30px] mb-8 flex flex-col gap-2.5 min-[861px]:mt-[50px]">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            09 / GUESTBOOK
          </span>
          <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Sign the <em className="font-serif italic">book</em>
          </h1>
          <p className="mt-2 mb-0 max-w-2xl leading-[1.75] text-ink-soft">
            Dropped by to explore the site or try the hanging mascot? Leave a
            short note below for the community wall.
          </p>
        </div>

        <ToastProvider>
          <GuestbookClient initialUser={user} githubEnabled={githubEnabled} />
        </ToastProvider>
      </div>
    </div>
  );
}
