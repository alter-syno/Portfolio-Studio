import { PROJECTS, SITE_PROFILE } from "@/Data";
import type { ProjectItem } from "@/Types/Portfolio";

interface ProjectListProps {
  projects?: ProjectItem[];
  githubUrl?: string;
}

export function ProjectList({
  projects = PROJECTS,
  githubUrl = SITE_PROFILE.githubUrl,
}: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="grid grid-cols-1 items-center gap-6 rounded-[2px] border border-rule bg-paper-deep p-[clamp(28px,4vw,48px)] text-left min-[861px]:grid-cols-[auto_1fr] min-[861px]:gap-10">
        <div
          className="projects-badge grid h-[clamp(120px,14vw,190px)] w-[clamp(120px,14vw,190px)] place-items-center rounded-full bg-forest font-serif text-[clamp(2.4rem,4vw,3.6rem)] italic text-paper shadow-[0_18px_34px_-14px_rgba(30,59,47,0.5)]"
          aria-hidden="true"
        >
          {"{ }"}
        </div>
        <div>
          <p className="m-0 mb-[22px] font-serif text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.2] text-ink">
            Project section coming soon! Check out my GitHub here in the
            meantime! Big things in the works :)
          </p>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            View my GitHub →
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
      {projects.map((project, idx) => (
        <a
          key={project.id}
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex flex-col justify-between gap-[18px] rounded-[2px] border border-rule bg-paper-card p-7 transition-all duration-300 ease-[var(--ease)] hover:-translate-y-1.5 hover:-rotate-[1.2deg] hover:bg-paper hover:shadow-[6px_8px_0_var(--ink)] tone-${project.tone}`}
        >
          <div>
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              {String(idx + 1).padStart(2, "0")} / {project.year}
            </span>
            <h3 className="mt-2.5 mb-1.5 font-serif text-[1.35rem] leading-[1.2] font-normal text-ink">
              {project.title}
            </h3>
            <p className="m-0 text-[0.9rem] leading-[1.68] text-ink-soft">
              {project.tagline}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              {project.tags.join(" · ")}
            </span>
            <span aria-hidden="true">↗</span>
          </div>
        </a>
      ))}
    </div>
  );
}
