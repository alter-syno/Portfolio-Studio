export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://www.jhonladines.top";

export const GOOGLE_SITE_VERIFICATION =
  process.env.GOOGLE_SITE_VERIFICATION || "";

export const SEO_DEFAULTS = {
  siteName: "Jhon Ladines",
  titleDefault: "Jhon Ladines — Agentic AI Developer & Full Stack Developer",
  titleTemplate: "%s — Jhon Ladines",
  description:
    "Portfolio of Jhon Ladines, a freelance Agentic AI Developer and Full Stack Developer building custom MCP servers, AI workflow automations, and TypeScript, Python, and Next.js web applications.",
  keywords: [
    "Jhon Ladines",
    "Agentic AI Developer",
    "Full Stack Developer",
    "MCP Server Developer",
    "Model Context Protocol",
    "Faber MCP",
    "Claude Code",
    "Next.js 16 Portfolio",
    "Rust Axum Backend",
    "TypeScript Developer",
    "Python AI Automation",
    "alter-syno",
  ],
  locale: "en_US",
  themeColor: "#ece5da",
  accentColor: "#c15f3c",
} as const;
