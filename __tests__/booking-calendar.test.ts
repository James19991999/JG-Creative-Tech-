import {
  buildMonthGrid,
  firstBookableDate,
  isBookableIso,
  parseIsoDate,
} from "@/lib/booking-calendar";
import { validateBookingForm } from "@/lib/validate-booking";

const today = { year: 2026, monthIndex: 11, day: 29 }; // Tue 29 Dec 2026

describe("booking calendar", () => {
  it("parses only real ISO dates", () => {
    expect(parseIsoDate("2027-01-04")).toEqual({ year: 2027, monthIndex: 0, day: 4 });
    expect(parseIsoDate("2027-02-30")).toBeNull();
    expect(parseIsoDate("tomorrow")).toBeNull();
  });

  it("starts at the next weekday", () => {
    expect(firstBookableDate(today)).toEqual({ year: 2026, monthIndex: 11, day: 30 });
    // Friday -> Monday
    expect(firstBookableDate({ year: 2027, monthIndex: 0, day: 1 })).toEqual({
      year: 2027,
      monthIndex: 0,
      day: 4,
    });
  });

  it("disables past days, today and weekends in the grid", () => {
    const grid = buildMonthGrid(2026, 11, today);
    const bookable = grid.filter((c) => c.bookable).map((c) => c.day);
    expect(bookable).toEqual([30, 31]);
    const jan = buildMonthGrid(2027, 0, today).filter((c) => c.bookable).map((c) => c.day);
    expect(jan).not.toContain(2); // Saturday
    expect(jan).toContain(4);
  });

  it("pads the first week with blanks", () => {
    // 1 Dec 2026 is a Tuesday
    const grid = buildMonthGrid(2026, 11, today);
    expect(grid.slice(0, 2).every((c) => c.day === null)).toBe(true);
    expect(grid[2].day).toBe(1);
  });

  it("server check rejects past, weekend and far-future dates", () => {
    const now = new Date(Date.UTC(2026, 11, 29, 12));
    expect(isBookableIso("2026-11-13", now)).toBe(false);
    expect(isBookableIso("2027-01-02", now)).toBe(false);
    expect(isBookableIso("2027-01-05", now)).toBe(true);
    expect(isBookableIso("2027-06-01", now)).toBe(false);
  });

  it("validation reports a bad date", () => {
    const result = validateBookingForm({
      name: "A",
      email: "a@b.co",
      date: "2020-01-01",
      time: "10:30 AM",
    });
    expect(result.valid).toBe(false);
  });
});
