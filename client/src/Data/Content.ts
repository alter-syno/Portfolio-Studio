import type { ContentItem } from "@/Types/Portfolio";

export const CONTENT_ITEMS: ContentItem[] = [
  {
    id: "a-01",
    kind: "article",
    date: "DEC 2026",
    title:
      "Getting Started With Agentic AI Coding: From Chat Prompts to Tool Loops",
    description:
      "A beginner-friendly guide to moving beyond copy-pasting chat snippets into structured, verifiable agentic coding workflows.",
    host: "Articles",
    url: "/articles/getting-started-with-agentic-ai-coding",
    tone: "forest",
    thumbnail: "/images/articles/getting-started-with-agentic-ai-coding.png",
  },
  {
    id: "a-02",
    kind: "article",
    date: "NOV 2026",
    title: "Building Your First Practical MCP Server in TypeScript",
    description:
      "How Model Context Protocol (MCP) servers expose local tools, APIs, and database queries cleanly to Claude Code and other AI clients.",
    host: "Articles",
    url: "/articles/building-your-first-mcp-server",
    tone: "maroon",
    thumbnail: "/images/articles/building-your-first-mcp-server.png",
  },
  {
    id: "a-03",
    kind: "article",
    date: "OCT 2026",
    title:
      "Writing Reusable AI Skills & Project Rules That Agents Actually Follow",
    description:
      "How to structure SKILL.md files and AGENTS.md rules so your AI coding assistant follows your stack conventions without wasting tokens.",
    host: "Articles",
    url: "/articles/writing-reusable-ai-skills-and-rules",
    tone: "navy",
    thumbnail: "/images/articles/writing-reusable-ai-skills-and-rules.png",
  },
  {
    id: "a-04",
    kind: "article",
    date: "SEP 2026",
    title:
      "MD Planning: Why a 30-Line Markdown Spec Saves Hours of Agent Debugging",
    description:
      "Using lightweight Markdown plans to lock down routes, data shapes, and edge cases before letting an AI agent edit your codebase.",
    host: "Articles",
    url: "/articles/md-planning-spec-driven-coding",
    tone: "brown",
    thumbnail: "/images/articles/md-planning-spec-driven-coding.png",
  },
  {
    id: "a-05",
    kind: "article",
    date: "AUG 2026",
    title:
      "Connecting AI Agents Safely to Real Databases & Private Company APIs",
    description:
      "Practical guardrails for freelance and client projects: read-only defaults, masked env files, parameterized queries, and confirm-first writes.",
    host: "Articles",
    url: "/articles/connecting-ai-agents-to-real-databases",
    tone: "forest",
    thumbnail: "/images/articles/connecting-ai-agents-to-real-databases.png",
  },
  {
    id: "yt-01",
    kind: "video",
    date: "AUG 2025",
    title:
      "Creating a Simple and Functional Food Menu Application Using Visual Basic",
    description:
      "Full Visual Basic walkthrough covering project overview, functional logic, and optional custom UI styling.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=ZisEI4Yup4U",
    tone: "maroon",
    thumbnail: "https://i.ytimg.com/vi/ZisEI4Yup4U/hqdefault.jpg",
  },
  {
    id: "yt-02",
    kind: "video",
    date: "AUG 2025",
    title: "How to Install Visual Studio Community",
    description:
      "Step-by-step installation guide for Visual Studio Community, including workarounds for common 2022 installer errors.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=JOJaUBYxe8o",
    tone: "navy",
    thumbnail: "https://i.ytimg.com/vi/JOJaUBYxe8o/hqdefault.jpg",
  },
  {
    id: "yt-03",
    kind: "video",
    date: "MAR 2025",
    title: "Login form with Database",
    description:
      "Complete tutorial building Register, Login, and Home pages connected to a live database from scratch.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=_7MMzZyrmgY",
    tone: "brown",
    thumbnail: "https://i.ytimg.com/vi/_7MMzZyrmgY/hqdefault.jpg",
  },
  {
    id: "yt-04",
    kind: "video",
    date: "MAR 2025",
    title: "Sign Up Form with Database in Java NetBeans",
    description:
      "Wiring up a Java NetBeans sign-up form with the SQL JDBC driver and persisting user registrations.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=QhaVqBhlQQc",
    tone: "forest",
    thumbnail: "https://i.ytimg.com/vi/QhaVqBhlQQc/hqdefault.jpg",
  },
  {
    id: "yt-05",
    kind: "video",
    date: "FEB 2025",
    title: "How To Download Xampp In Windows 10 Tutorial",
    description:
      "Quick setup walkthrough for downloading and installing XAMPP for local PHP and MySQL development on Windows.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=h_s-tEpBOEc",
    tone: "maroon",
    thumbnail: "https://i.ytimg.com/vi/h_s-tEpBOEc/hqdefault.jpg",
  },
  {
    id: "yt-06",
    kind: "video",
    date: "FEB 2025",
    title: "Admin Login System | NetBeans Java",
    description:
      "Building an admin authentication flow in Java using NetBeans with credential checks and dashboard navigation.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=z7qUdw_dfD8",
    tone: "navy",
    thumbnail: "https://i.ytimg.com/vi/z7qUdw_dfD8/hqdefault.jpg",
  },
  {
    id: "yt-07",
    kind: "video",
    date: "JAN 2025",
    title: "NetBeans 8.2 Installation Tutorial",
    description:
      "Complete guide to downloading, configuring, and running NetBeans 8.2 cleanly for Java projects.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=bkQaDkkmtKI",
    tone: "brown",
    thumbnail: "https://i.ytimg.com/vi/bkQaDkkmtKI/hqdefault.jpg",
  },
  {
    id: "yt-08",
    kind: "video",
    date: "JAN 2025",
    title: "Making a Calculator in Java NetBeans",
    description:
      "Designing and coding a functional desktop calculator application in Java NetBeans.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=3IaBu1aeV1o",
    tone: "forest",
    thumbnail: "https://i.ytimg.com/vi/3IaBu1aeV1o/hqdefault.jpg",
  },
  {
    id: "yt-09",
    kind: "video",
    date: "JAN 2025",
    title: "Maven Error in NetBeans Tutorial",
    description:
      "Fixing common Maven build and dependency errors when creating or running Java projects in NetBeans.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=bfPBgEyUmt8",
    tone: "maroon",
    thumbnail: "https://i.ytimg.com/vi/bfPBgEyUmt8/hqdefault.jpg",
  },
  {
    id: "yt-10",
    kind: "video",
    date: "NOV 2024",
    title: "How to install 2077 Theme in Discord (Inspired by VS Code Theme)",
    description:
      "Customizing Discord with the VS Code-inspired 2077 theme using Vencord.",
    host: "YouTube",
    url: "https://www.youtube.com/watch?v=JPa1tn7sMs8",
    tone: "navy",
    thumbnail: "https://i.ytimg.com/vi/JPa1tn7sMs8/hqdefault.jpg",
  },
];
