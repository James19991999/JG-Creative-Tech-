/**
 * Pure date helpers for the consultation calendar. Dates are handled as
 * plain calendar dates ("YYYY-MM-DD") so there is no time-zone drift
 * between the browser and the API route.
 */

export const BOOKING_MAX_DAYS_AHEAD = 90;

export type CalendarCell = {
  /** Day of month, or null for the blank cells before the 1st. */
  day: number | null;
  /** "YYYY-MM-DD" for real days. */
  iso: string | null;
  bookable: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

/** Parses "YYYY-MM-DD" strictly; returns null for anything else or impossible dates. */
export function parseIsoDate(value: string): { year: number; monthIndex: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, monthIndex, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== monthIndex ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, monthIndex, day };
}

export function isWeekday(year: number, monthIndex: number, day: number): boolean {
  const dow = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
  return dow !== 0 && dow !== 6;
}

/** Days since 1970-01-01 for a calendar date, for simple range maths. */
function dayNumber(year: number, monthIndex: number, day: number): number {
  return Math.floor(Date.UTC(year, monthIndex, day) / 86_400_000);
}

/**
 * A date can be booked if it is a weekday, after today, and within
 * BOOKING_MAX_DAYS_AHEAD. `today` is the caller's current calendar date.
 */
export function isBookableDate(
  year: number,
  monthIndex: number,
  day: number,
  today: { year: number; monthIndex: number; day: number }
): boolean {
  if (!isWeekday(year, monthIndex, day)) return false;
  const diff =
    dayNumber(year, monthIndex, day) - dayNumber(today.year, today.monthIndex, today.day);
  return diff >= 1 && diff <= BOOKING_MAX_DAYS_AHEAD;
}

/** Server-side check for an ISO date string. Allows one day of time-zone slack. */
export function isBookableIso(value: string, now: Date = new Date()): boolean {
  const parsed = parseIsoDate(value);
  if (!parsed) return false;
  if (!isWeekday(parsed.year, parsed.monthIndex, parsed.day)) return false;
  const diff =
    dayNumber(parsed.year, parsed.monthIndex, parsed.day) -
    dayNumber(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return diff >= 0 && diff <= BOOKING_MAX_DAYS_AHEAD + 1;
}

/** Month grid with Monday-first or Sunday-first weeks (Sunday-first here, matching the labels). */
export function buildMonthGrid(
  year: number,
  monthIndex: number,
  today: { year: number; monthIndex: number; day: number }
): CalendarCell[] {
  const firstDow = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: CalendarCell[] = [];
  for (let i = 0; i < firstDow; i++) cells.push({ day: null, iso: null, bookable: false });
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      iso: toIsoDate(year, monthIndex, day),
      bookable: isBookableDate(year, monthIndex, day, today),
    });
  }
  return cells;
}

/** First bookable date on or after tomorrow. */
export function firstBookableDate(today: { year: number; monthIndex: number; day: number }) {
  for (let offset = 1; offset <= 14; offset++) {
    const d = new Date(Date.UTC(today.year, today.monthIndex, today.day + offset));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const day = d.getUTCDate();
    if (isWeekday(y, m, day)) return { year: y, monthIndex: m, day };
  }
  return { year: today.year, monthIndex: today.monthIndex, day: today.day + 1 };
}
