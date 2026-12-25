import { MONTHS } from "../lib/dates";
import type { Job } from "../types";
import WorkIcon from "./WorkIcon";

/** "YYYY-MM" as a count of months, so two of them can be subtracted. */
function toMonths(ym: string) {
  const [year = 0, month = 1] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
}

const thisMonth = () => new Date().getFullYear() * 12 + new Date().getMonth();

const label = (months: number) => `${MONTHS[months % 12]} ${Math.floor(months / 12)}`;

const plural = (n: number, unit: string) => (n ? `${n} ${unit}${n > 1 ? "s" : ""}` : "");

// Inclusive of the end month, which is how LinkedIn counts it — Sep to Jun
// reads as 10 months there, not 9.
function duration(start: number, end: number) {
  const months = end - start + 1;
  return [plural(Math.floor(months / 12), "yr"), plural(months % 12, "mo")]
    .filter(Boolean)
    .join(" ");
}

export default function WorkRow({ job }: { job: Job }) {
  const start = toMonths(job.start);
  const end = job.end ? toMonths(job.end) : null;

  return (
    <a href={job.link} target="_blank" rel="noopener noreferrer" className="work-row">
      <WorkIcon job={job} />
      <span className="work-body">
        <span className="work-company">{job.company}</span>
        <span className="work-meta">
          {[job.role, job.location, duration(start, end ?? thisMonth())].join(" · ")}
        </span>
      </span>
      <span className="work-range">
        {label(start)} – {end === null ? "Present" : label(end)}
      </span>
    </a>
  );
}
