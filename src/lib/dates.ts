export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

// "YYYY-MM-DD" parses as midnight UTC, so it has to be formatted in UTC too:
// in local time every date reads a day early anywhere west of Greenwich.
// Formatters are shared because building one is far dearer than using it.
const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const fullFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function format(formatter: Intl.DateTimeFormat, date: string) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? date : formatter.format(parsed);
}

/** "2026-07-10" -> "Jul 2026" */
export const formatMonth = (date: string) => format(monthFormat, date);

/** "2026-07-10" -> "July 10, 2026" */
export const formatFull = (date: string) => format(fullFormat, date);
