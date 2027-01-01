import type { ServiceOffering } from "@/Types/Portfolio";

export const SERVICES: ServiceOffering[] = [
  {
    id: "srv-mcp",
    number: "01",
    title: "Custom MCP Servers & AI Tooling",
    tagline:
      "Connect Claude, Codex, and internal agents safely to your real databases and APIs.",
    description:
      "End-to-end Model Context Protocol (MCP) servers engineered with strict input validation, read-only guards, secret masking, and clean tool schemas so AI agents work reliably on real company data.",
    deliverables: [
      "Typed TypeScript or Rust MCP server",
      "SQL / NoSQL / REST API tool wrappers with confirm guards",
      "Auth, secret masking, and automated test suite",
      "Setup guide for Claude Code, Antigravity, or Cursor",
    ],
    turnaround: "1 – 2 weeks",
    idealFor: "Engineering teams & startups",
    ctaSubject: "Inquiry: Custom MCP Server Build",
    tone: "forest",
    active: true,
    sortOrder: 1,
  },
  {
    id: "srv-workflows",
    number: "02",
    title: "Agentic AI Workflow Automations",
    tagline:
      "Turn repetitive internal operations into dependable, auditable AI pipelines.",
    description:
      "Design and ship practical AI automations combining LLMs, structured outputs, webhooks, n8n, Python, and TypeScript—built for real reliability instead of brittle prompt demos.",
    deliverables: [
      "Workflow architecture & spec-driven plan",
      "Automated pipelines with retry & error handling",
      "Structured logging & human-in-the-loop checkpoints",
      "Handoff documentation for your team",
    ],
    turnaround: "1 – 3 weeks",
    idealFor: "Operations & product teams",
    ctaSubject: "Inquiry: Agentic AI Workflow Automation",
    tone: "maroon",
    active: true,
    sortOrder: 2,
  },
  {
    id: "srv-fullstack",
    number: "03",
    title: "Full-Stack Web Applications",
    tagline:
      "Fast, editorial-grade Next.js frontends backed by Rust, Node, Python, or Laravel.",
    description:
      "Production web apps, internal dashboards, and RBAC admin studios built with TypeScript, Next.js, Tailwind CSS, PostgreSQL/Supabase (RLS), MongoDB, and clean CI/CD deployment.",
    deliverables: [
      "Responsive Next.js + TypeScript frontend",
      "Secured REST API & indexed database schema",
      "Authentication, role permissions & validation",
      "Vercel / Render / Docker production deployment",
    ],
    turnaround: "2 – 5 weeks",
    idealFor: "Founders & private companies",
    ctaSubject: "Inquiry: Full-Stack Web Application",
    tone: "navy",
    active: true,
    sortOrder: 3,
  },
  {
    id: "srv-advisory",
    number: "04",
    title: "Agentic Coding & Architecture Advisory",
    tagline:
      "Help your developers adopt structured spec-driven AI workflows and clean tooling.",
    description:
      "Hands-on pairing, codebase audits, custom reusable skills/rules, and architecture reviews to help solo builders or engineering teams ship faster without sacrificing code quality.",
    deliverables: [
      "Custom repo rules, skills & MD planning templates",
      "Security & architecture review notes",
      "Live pairing session or async Loom walkthrough",
    ],
    turnaround: "Flexible / Async",
    idealFor: "Solo builders & small dev teams",
    ctaSubject: "Inquiry: Agentic AI Advisory",
    tone: "brown",
    active: true,
    sortOrder: 4,
  },
];
