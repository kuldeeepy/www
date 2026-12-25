import type { Project } from "../types";

export default function ProjectCard({ project }: { project: Project }) {
  const { name, short, tag, shot, code, demo } = project;

  return (
    <a
      href={project.demo ?? project.code}
      target="_blank"
      rel="noopener noreferrer"
      className="proj-card"
    >
      <span className="proj-shot">
        <span className="proj-frame">
          {/* Some things have no screen to photograph -- a menu bar app, a
              CLI. Those get a letter rather than a fake shot. */}
          {shot ? (
            <img src={shot} alt="" loading="lazy" draggable={false} />
          ) : (
            <span className="proj-letter">{name[0]}</span>
          )}
        </span>
      </span>
      <span className="proj-body">
        <span className="proj-head">
          <span className="proj-name">{name}</span>
          {tag && <span className="proj-tag">{tag}</span>}
          <svg
            className="proj-arrow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </span>
        <span className="proj-short">{short}</span>
        <span className="proj-foot">
          {code && <span className="proj-link">code</span>}
          {demo && <span className="proj-link">demo &rarr;</span>}
        </span>
      </span>
    </a>
  );
}
