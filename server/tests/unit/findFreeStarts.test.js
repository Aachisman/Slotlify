import { describe, it, expect } from "vitest";
import { findFreeStarts } from "../../src/availability/findFreeStarts.js";
import { timeToMinutes as m, minutesToTime } from "../../src/utils/time.js";

// Helpers so the tests read like the Java exercise: times as "09:30" text.
const booking = (start, end) => ({ start: m(start), end: m(end) });
const run = (options) =>
  findFreeStarts({ stepMinutes: 15, bookings: [], now: -1, ...options }).map(minutesToTime);

const mainDay = {
  open: m("09:00"),
  close: m("13:00"),
  durationMinutes: 30,
  bookings: [booking("09:30", "10:00"), booking("10:15", "10:45"), booking("12:00", "12:20")],
};

describe("findFreeStarts", () => {
  it("finds the gaps between bookings", () => {
    expect(run(mainDay)).toEqual(["09:00", "10:45", "11:00", "11:15", "11:30", "12:30"]);
  });

  it("hides slots that start before or at 'now'", () => {
    expect(run({ ...mainDay, now: m("10:50") })).toEqual(["11:00", "11:15", "11:30", "12:30"]);
  });

  it("returns nothing on a closed day", () => {
    expect(run({ open: null, close: null, durationMinutes: 30 })).toEqual([]);
  });

  it("returns nothing when the service is longer than the opening hours", () => {
    expect(run({ open: m("09:00"), close: m("09:45"), durationMinutes: 60 })).toEqual([]);
  });

  it("only offers slots that end by closing time", () => {
    expect(run({ open: m("09:00"), close: m("10:00"), durationMinutes: 20 })).toEqual([
      "09:00",
      "09:15",
      "09:30",
    ]);
  });

  it("allows a slot that starts exactly when a booking ends", () => {
    const result = run({
      open: m("09:00"),
      close: m("10:00"),
      durationMinutes: 30,
      bookings: [booking("09:00", "09:30")],
    });
    expect(result).toEqual(["09:30"]);
  });

  it("returns nothing when the day is fully booked", () => {
    const result = run({
      open: m("09:00"),
      close: m("10:00"),
      durationMinutes: 30,
      bookings: [booking("09:00", "10:00")],
    });
    expect(result).toEqual([]);
  });

  it("returns nothing once the clinic has closed for the day", () => {
    expect(run({ ...mainDay, bookings: [], now: m("14:00") })).toEqual([]);
  });

  it("works when bookings are not sorted", () => {
    const shuffled = { ...mainDay, bookings: [...mainDay.bookings].reverse() };
    expect(run(shuffled)).toEqual(run(mainDay));
  });

  it("handles a closing time just before midnight", () => {
    const result = run({ open: m("22:00"), close: m("23:59"), durationMinutes: 30, stepMinutes: 30 });
    expect(result).toEqual(["22:00", "22:30", "23:00"]);
  });
});
