import type { Metadata } from "next";
import { CornerSprig, PottedBotanical } from "@/UI/Decorations/BotanicalPlants";
import { Reveal } from "@/UI/Decorations/Reveal";
import { ParallaxImage } from "@/UI/Decorations/ParallaxImage";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await portfolioDataService.getBundle();
  return {
    title: "About",
    description: profile.aboutShortBio,
    alternates: { canonical: "/about" },
    icons: {
      icon: [{ url: "/icons/about.png?v=2", type: "image/png" }],
      shortcut: ["/icons/about.png?v=2"],
      apple: [{ url: "/icons/about.png?v=2", type: "image/png" }],
    },
    openGraph: {
      title: `About — ${profile.fullName}`,
      description: profile.aboutShortBio,
      url: "/about",
      images: [
        {
          url: "/og/about.png",
          width: 1200,
          height: 630,
          alt: `About ${profile.fullName} — ${profile.role}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `About — ${profile.fullName}`,
      description: profile.aboutShortBio,
      images: ["/og/about.png"],
    },
  };
}

const PORTFOLIO_STACK = [
  {
    code: "01 / FRONTEND & MOTION",
    title: "Client Application",
    tone: "forest",
    items: [
      "Next.js 15 (App Router)",
      "React 19",
      "TypeScript 5.8",
      "Tailwind CSS v4",
      "Framer Motion (LazyMotion)",
      "Lucide Icons",
      "Bun Runtime",
    ],
  },
  {
    code: "02 / BACKEND API",
    title: "Rust Server",
    tone: "maroon",
    items: [
      "Rust (Axum 0.8)",
      "Tokio Async Runtime",
      "Tower HTTP (CORS & Limits)",
      "Serde & BSON",
      "Reqwest (rustls)",
      "30s TTL Bundle Cache",
    ],
  },
  {
    code: "03 / DATA & AUTH",
    title: "Storage & Identity",
    tone: "navy",
    items: [
      "MongoDB (Indexed Collections)",
      "Supabase PostgreSQL (RLS)",
      "Prisma ORM 6",
      "NextAuth.js v5 (Credentials + Google)",
      "Zod 4 Validators",
      "bcryptjs",
    ],
  },
  {
    code: "04 / SECURITY, DEPLOY & QA",
    title: "Platform & Deployment",
    tone: "brown",
    items: [
      "Vercel (Client Hosting)",
      "Render + Docker (Rust Server)",
      "GitHub Actions CI/CD",
      "HMAC-SHA256 + Nonce API Guard",
      "Sliding-Window Rate Limiter",
      "Cloudinary Media Storage",
      "Brevo Transactional Email",
      "Faber MCP & Antigravity",
      "Vitest & Playwright",
    ],
  },
] as const;

export default async function AboutPage() {
  const { profile, experiences, education } =
    await portfolioDataService.getBundle();

  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <CornerSprig />
      <PottedBotanical className="[animation-delay:-4s] min-[861px]:-right-3 min-[861px]:bottom-2 min-[861px]:w-[clamp(105px,11vw,155px)] min-[861px]:opacity-[0.15]" />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          02 / ABOUT
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          About <em className="font-serif italic">me</em>
        </h1>
      </div>

      <section className="relative mt-[130px] grid grid-cols-1 items-start gap-7 rounded-[2px] border border-rule bg-paper-deep p-6 min-[861px]:mt-[100px] min-[861px]:grid-cols-[320px_1fr] min-[861px]:gap-14 min-[861px]:p-11">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2px]"
          aria-hidden="true"
        >
          <PottedBotanical className="!right-3 !bottom-0 !w-[104px] !opacity-[0.2] min-[861px]:!right-5 min-[861px]:!bottom-0 min-[861px]:!w-[132px] min-[861px]:!opacity-[0.22]" />
        </div>

        <div className="photo grain about-portrait group relative z-[2] mx-auto -mt-[130px] h-[380px] w-[min(280px,72%)] overflow-hidden bg-paper-deep shadow-[0_22px_40px_-18px_rgba(22,21,19,0.45),0_6px_14px_-8px_rgba(22,21,19,0.25)] min-[861px]:mx-0 min-[861px]:-mt-[110px] min-[861px]:h-[480px] min-[861px]:w-full">
          <ParallaxImage
            src={profile.portrait.src}
            alt={profile.portrait.alt}
            speed={0.07}
            delayMs={80}
            className="h-full w-full object-cover object-[center_20%] transition-transform duration-[1200ms] ease-[var(--ease)] group-hover:scale-[1.03]"
          />
        </div>

        <div className="relative z-[2] flex flex-col gap-[18px] leading-[1.8] text-ink-soft">
          {profile.aboutLongBio.map((paragraph, i) => (
            <p key={i} className="m-0">
              {paragraph}
            </p>
          ))}

          <div className="mt-2.5">
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
            >
              Download CV →
            </a>
          </div>
        </div>
      </section>

      <Reveal>
        <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            02 / 02 EXPERIENCE
          </span>
          <h2 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Experience
          </h2>
        </div>

        <div className="flex flex-col gap-[18px]">
          {experiences.map((exp) =>
            exp.companyUrl ? (
              <a
                key={`${exp.company}-${exp.period}`}
                href={exp.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid grid-cols-1 items-start gap-2 rounded-[2px] border border-rule bg-paper-card p-[22px] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-1.5 hover:-rotate-[1.2deg] hover:bg-paper hover:shadow-[6px_8px_0_var(--ink)] min-[861px]:grid-cols-[170px_1fr_auto] min-[861px]:gap-6 min-[861px]:px-[30px] min-[861px]:py-[26px]"
              >
                <div className="pt-1 text-[0.78rem] uppercase tracking-[0.06em] text-ink-muted">
                  {exp.period}
                </div>
                <div>
                  <h3 className="m-0 mb-1.5 font-serif text-[1.35rem] leading-[1.2] font-normal text-ink">
                    {exp.role}
                  </h3>
                  <p className="m-0 text-[0.9rem] leading-[1.68] text-ink-soft">
                    {exp.summary}
                  </p>
                </div>
                <div className="whitespace-nowrap font-mono text-[0.85rem] text-ink">
                  {exp.company} ↗
                </div>
              </a>
            ) : (
              <div
                key={`${exp.company}-${exp.period}`}
                className="grid grid-cols-1 items-start gap-2 rounded-[2px] border border-rule bg-paper-card p-[22px] min-[861px]:grid-cols-[170px_1fr_auto] min-[861px]:gap-6 min-[861px]:px-[30px] min-[861px]:py-[26px]"
              >
                <div className="pt-1 text-[0.78rem] uppercase tracking-[0.06em] text-ink-muted">
                  {exp.period}
                </div>
                <div>
                  <h3 className="m-0 mb-1.5 font-serif text-[1.35rem] leading-[1.2] font-normal text-ink">
                    {exp.role}
                  </h3>
                  <p className="m-0 text-[0.9rem] leading-[1.68] text-ink-soft">
                    {exp.summary}
                  </p>
                </div>
                <div className="whitespace-nowrap font-mono text-[0.85rem] text-ink">
                  {exp.company}
                </div>
              </div>
            )
          )}
        </div>
      </Reveal>

      <Reveal>
        <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            02 / 03 EDUCATION
          </span>
          <h2 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Education
          </h2>
        </div>

        <div className="flex flex-col gap-[18px]">
          {education.map((edu) => (
            <a
              key={`${edu.degree}-${edu.period}`}
              href={edu.institutionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="grid grid-cols-1 items-start gap-2 rounded-[2px] border border-rule bg-paper-card p-[22px] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-1.5 hover:-rotate-[1.2deg] hover:bg-paper hover:shadow-[6px_8px_0_var(--ink)] min-[861px]:grid-cols-[170px_1fr_auto] min-[861px]:gap-6 min-[861px]:px-[30px] min-[861px]:py-[26px]"
            >
              <div className="pt-1 text-[0.78rem] uppercase tracking-[0.06em] text-ink-muted">
                {edu.period}
              </div>
              <div>
                <h3 className="m-0 mb-1.5 font-serif text-[1.35rem] leading-[1.2] font-normal text-ink">
                  {edu.degree}
                </h3>
                <p className="m-0 text-[0.9rem] leading-[1.68] text-ink-soft">
                  {edu.details}
                </p>
              </div>
              <div className="whitespace-nowrap font-mono text-[0.85rem] text-ink">
                {edu.institution} ↗
              </div>
            </a>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            02 / 04 PORTFOLIO STACK
          </span>
          <h2 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Built <em className="font-serif italic">with</em>
          </h2>
        </div>

        <div className="relative z-[2] grid grid-cols-1 gap-5 min-[861px]:grid-cols-2">
          {PORTFOLIO_STACK.map((group) => (
            <div
              key={group.code}
              className={`rounded-[2px] border border-rule bg-paper-card p-6 transition-all duration-300 ease-[var(--ease)] hover:-translate-y-1 hover:bg-paper hover:shadow-[6px_8px_0_var(--ink)] tone-${group.tone}`}
            >
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.09em] text-[var(--tone,var(--accent))]">
                {group.code}
              </span>
              <h3 className="mt-1.5 mb-4 font-serif text-[1.35rem] leading-[1.2] font-normal text-ink">
                {group.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.76rem] leading-[1.3] text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
