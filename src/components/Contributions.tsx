import { useEffect, useRef, useState, type CSSProperties } from "react";

import { formatFull, MONTHS } from "../lib/dates";
import {
  getContributions,
  type ContributionDay,
  type ContributionYear,
} from "../services/github";

// The API returns a flat list of days starting on a Sunday, so chunking by 7
// gives the columns directly — no date maths needed.
function toWeeks(days: ContributionDay[]) {
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

// One label per month, on the first week whose Sunday falls in it. Column 0 is
// skipped: the year opens mid-month, so its label would sit next to the real
// start of the following month and the two would collide.
function monthLabels(weeks: ContributionDay[][]) {
  const months = weeks.map(([sunday]) => (sunday ? new Date(sunday.date).getUTCMonth() : -1));
  return months.flatMap((month, col) =>
    col > 0 && month !== months[col - 1] ? [{ col, name: MONTHS[month] }] : [],
  );
}

const title = ({ count, date }: ContributionDay) =>
  `${count} contribution${count === 1 ? "" : "s"} on ${formatFull(date)}`;

export default function Contributions({ user }: { user: string }) {
  const [year, setYear] = useState<ContributionYear | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void getContributions(user).then(setYear);
  }, [user]);

  // Where the year doesn't fit, open on the most recent weeks rather than a
  // year-old empty stretch.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [year]);

  if (!year) return <div className="contrib-placeholder" />;

  const weeks = toWeeks(year.days);
  if (!weeks.length) return null;

  return (
    <div className="contrib">
      <div className="contrib-scroll" ref={scroller}>
        <div className="contrib-grid" style={{ "--weeks": weeks.length } as CSSProperties}>
          {monthLabels(weeks).map(({ col, name }) => (
            <span key={col} className="contrib-month" style={{ gridColumn: col + 1 }}>
              {name}
            </span>
          ))}
          {weeks.map((week, w) =>
            week.map((day, d) => (
              <span
                key={day.date}
                className="contrib-day"
                data-level={day.level}
                style={{ gridColumn: w + 1, gridRow: d + 2 }}
                title={title(day)}
              />
            )),
          )}
        </div>
      </div>
      <span className="contrib-total">{year.total} in the last year</span>
    </div>
  );
}
