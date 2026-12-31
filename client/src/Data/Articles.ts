import type { ArticleEntry } from "@/Types/Portfolio";

export const ARTICLES: ArticleEntry[] = [
  {
    slug: "getting-started-with-agentic-ai-coding",
    date: "DEC 2026",
    readTime: "6 min read",
    title:
      "Getting Started With Agentic AI Coding: From Chat Prompts to Tool Loops",
    description:
      "A beginner-friendly guide to moving beyond copy-pasting chat snippets into structured, verifiable agentic coding workflows.",
    tone: "forest",
    tags: ["Agentic AI", "Beginner Guide", "Workflow"],
    thumbnail: "/images/articles/getting-started-with-agentic-ai-coding.png",
    sections: [
      {
        heading: "What Actually Makes Coding 'Agentic'",
        paragraphs: [
          "Standard AI chat stops at generating text: you ask a question, copy a snippet, paste it into your editor, and manually fix whatever broke. Agentic coding closes that loop by letting the model read your repository, edit files directly, run your build or test suite, read the actual error output, and iterate until the checks pass.",
          "The shift for beginners is moving from 'write me a login page' to giving the agent clear context, tight constraints, and a concrete verification command.",
        ],
      },
      {
        heading: "The 4-Step Loop Every Beginner Should Use",
        paragraphs: [
          "When I guide newer developers into agentic coding, almost every bad session happens because they skip step 1 or step 4.",
        ],
        bullets: [
          "Inspect first: let the agent read package.json, config files, and existing patterns before writing a single line.",
          "Scope one slice: ask for one feature, route, or bug fix per turn instead of rewriting an entire app at once.",
          "Verify with real commands: always run typecheck, unit tests, or a dev server check after edits.",
          "Review the diff yourself: treat the agent like a fast junior teammate—never commit code you haven't read.",
        ],
      },
      {
        heading: "A Prompt Template That Works Consistently",
        paragraphs: [
          "Short, specific prompts outperform long vague paragraphs every time. Name the files, the expected behavior, and the check command:",
        ],
        code: `Goal: Add a /health API route returning { status: "ok", uptime }.
Files: Follow the pattern in src/app/api/.
Constraints: Zero new dependencies, strict TypeScript.
Verify: Run bun run test and curl http://localhost:3000/api/health.`,
      },
    ],
  },
  {
    slug: "building-your-first-mcp-server",
    date: "NOV 2026",
    readTime: "7 min read",
    title: "Building Your First Practical MCP Server in TypeScript",
    description:
      "How Model Context Protocol (MCP) servers expose local tools, APIs, and database queries cleanly to Claude Code and other AI clients.",
    tone: "maroon",
    tags: ["MCP", "TypeScript", "Tooling"],
    thumbnail: "/images/articles/building-your-first-mcp-server.png",
    sections: [
      {
        heading: "Why MCP Exists",
        paragraphs: [
          "Before Model Context Protocol (MCP), connecting an AI assistant to a local SQL database, an internal company API, or a custom utility meant writing one-off glue scripts for every editor. MCP standardizes how an AI client discovers tools, validates JSON input schemas, and receives structured results over stdio or HTTP.",
          "In client projects, I use small focused MCP servers to turn repetitive manual checks—like inspecting staging tables, checking logs, or validating config diffs—into safe, repeatable tool calls.",
        ],
      },
      {
        heading: "Design Small, Predictable Tools",
        paragraphs: [
          "The most common mistake in custom MCP servers is exposing one giant 'do_everything' tool or dumping 50 KB of raw JSON back into the model's context window.",
        ],
        bullets: [
          "Separate read tools from write tools (e.g., list_tables vs. update_record).",
          "Keep input schemas strict with Zod or JSON Schema so invalid arguments fail early.",
          "Return concise, structured summaries instead of raw unbounded payloads.",
          "Mask secrets, tokens, and credentials before returning output to the model.",
        ],
      },
      {
        heading: "Minimal Tool Registration Pattern",
        paragraphs: [
          "A single focused tool with clear descriptions and bounded output is easier for any LLM to call accurately:",
        ],
        code: `server.tool(
  "check_service_health",
  { url: z.string().url() },
  async ({ url }) => {
    const start = performance.now();
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const ms = Math.round(performance.now() - start);
    return {
      content: [{ type: "text", text: JSON.stringify({ status: res.status, ms }) }],
    };
  }
);`,
      },
    ],
  },
  {
    slug: "writing-reusable-ai-skills-and-rules",
    date: "OCT 2026",
    readTime: "5 min read",
    title:
      "Writing Reusable AI Skills & Project Rules That Agents Actually Follow",
    description:
      "How to structure SKILL.md files and AGENTS.md rules so your AI coding assistant follows your stack conventions without wasting tokens.",
    tone: "navy",
    tags: ["Skills", "AGENTS.md", "Productivity"],
    thumbnail: "/images/articles/writing-reusable-ai-skills-and-rules.png",
    sections: [
      {
        heading: "Why Long Instruction Files Get Ignored",
        paragraphs: [
          "When developers first discover AGENTS.md or custom skills, they often paste a 500-line wishlist of vague preferences ('write clean code', 'follow best practices'). That eats context window tokens on every turn and dilutes the rules that actually matter.",
          "Good skills are short, task-specific playbooks that load only when needed.",
        ],
      },
      {
        heading: "What Belongs in a Skill vs. Global Rules",
        paragraphs: [
          "Split your instructions into two layers so your agent stays fast and accurate:",
        ],
        bullets: [
          "Global rules (AGENTS.md): hard constraints that apply everywhere—package manager, secret-handling rules, confirm-before-delete guards, and test commands.",
          "Skills (SKILL.md): step-by-step workflows for recurring jobs like database migrations, deployment checklists, Laravel API scaffolding, or UI QA audits.",
          "Include concrete examples: show one exact command or file layout rather than three paragraphs of theory.",
        ],
      },
    ],
  },
  {
    slug: "md-planning-spec-driven-coding",
    date: "SEP 2026",
    readTime: "5 min read",
    title:
      "MD Planning: Why a 30-Line Markdown Spec Saves Hours of Agent Debugging",
    description:
      "Using lightweight Markdown plans to lock down routes, data shapes, and edge cases before letting an AI agent edit your codebase.",
    tone: "brown",
    tags: ["MD Planning", "Architecture", "Next.js"],
    thumbnail: "/images/articles/md-planning-spec-driven-coding.png",
    sections: [
      {
        heading: "The Hidden Cost of Jumping Straight to Code",
        paragraphs: [
          "AI agents are fast at writing files, which makes it tempting to skip planning. When requirements are ambiguous, the agent guesses—and you end up spending three times longer untangling mismatched API shapes, duplicate components, or broken routes.",
          "Spending five minutes writing a 30-line Markdown plan fixes 90% of that drift.",
        ],
      },
      {
        heading: "The 4 Sections I Put in Every MD Plan",
        paragraphs: ["Keep the spec short enough to read in 30 seconds:"],
        bullets: [
          "Goal & Non-Goals: what ships in this iteration and what stays untouched.",
          "Data & Routes: exact TypeScript interfaces, DB columns, or URL paths.",
          "Files to Touch: list the specific files to create or edit so the agent doesn't wander.",
          "Done Criteria: exact test commands and manual browser checks that prove it works.",
        ],
      },
    ],
  },
  {
    slug: "connecting-ai-agents-to-real-databases",
    date: "AUG 2026",
    readTime: "6 min read",
    title:
      "Connecting AI Agents Safely to Real Databases & Private Company APIs",
    description:
      "Practical guardrails for freelance and client projects: read-only defaults, masked env files, parameterized queries, and confirm-first writes.",
    tone: "forest",
    tags: ["Security", "Databases", "Freelance"],
    thumbnail: "/images/articles/connecting-ai-agents-to-real-databases.png",
    sections: [
      {
        heading: "Never Give an Agent Unrestricted Production Access",
        paragraphs: [
          "When building AI utilities for private companies, the hardest part is rarely the prompt—it is making sure an automated tool cannot accidentally drop a table, leak an API key into chat logs, or mutate production records without approval.",
          "Safety has to be enforced in code at the tool layer, not just requested politely in a system prompt.",
        ],
      },
      {
        heading: "My Default Guardrail Checklist",
        paragraphs: [
          "Every database or API integration I build for an agent follows these rules:",
        ],
        bullets: [
          "Read-only by default: separate read queries from write mutations and gate destructive actions behind an explicit user-confirmed flag.",
          "Parameterized queries only: never interpolate model-generated strings directly into SQL.",
          "Masked secrets: read .env files with values masked by default so keys never enter prompt transcripts or logs.",
          "Local & staging first: test migrations and seed scripts against local MySQL, PostgreSQL, or SQLite snapshots before touching live environments.",
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
