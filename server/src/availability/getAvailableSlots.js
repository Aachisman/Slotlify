import { DateTime } from "luxon";
import config from "../config.js";
import { findFreeStarts } from "./findFreeStarts.js";
import { timeToMinutes, minutesToTime } from "../utils/time.js";
import { findWorkingHoursForWeekday } from "../models/workingHoursModel.js";
import { findConfirmedBookingsBetween } from "../models/bookingModel.js";

// Works out the free slots for a service on a date like "2026-12-07".
// Handles the real-world parts (database, dates, timezones), then hands
// plain minute numbers to findFreeStarts, which does the actual algorithm.
export async function getAvailableSlots(service, date, now = new Date()) {
  const zone = config.businessTimeZone;

  // Midnight at the start and end of that date, in clinic time (IST).
  const dayStart = DateTime.fromISO(date, { zone }).startOf("day");
  const dayEnd = dayStart.plus({ days: 1 });

  // Converts a real moment in time to "minutes since that day's midnight".
  const toDayMinutes = (jsDate) =>
    Math.floor(DateTime.fromJSDate(jsDate).diff(dayStart, "minutes").minutes);

  // 1. Opening hours for that weekday (1 = Monday ... 7 = Sunday)
  const hours = await findWorkingHoursForWeekday(dayStart.weekday);

  // 2. Confirmed bookings on that day (stored in UTC in the database)
  const bookingRows = await findConfirmedBookingsBetween(dayStart.toJSDate(), dayEnd.toJSDate());
  const bookings = bookingRows.map((row) => ({
    start: toDayMinutes(row.starts_at),
    end: toDayMinutes(row.ends_at),
  }));

  // 3. Run the algorithm on plain numbers
  const freeStarts = findFreeStarts({
    open: hours ? timeToMinutes(hours.start_time) : null,
    close: hours ? timeToMinutes(hours.end_time) : null,
    durationMinutes: service.duration_minutes,
    stepMinutes: config.slotStepMinutes,
    bookings,
    now: toDayMinutes(now),
  });

  // 4. Convert back to real timestamps for the API response
  return freeStarts.map((startMinute) => {
    const startsAt = dayStart.plus({ minutes: startMinute });
    return {
      time: minutesToTime(startMinute), // "09:30" in clinic time, for display
      startsAt: startsAt.toUTC().toISO(), // exact moment, sent back when booking
      endsAt: startsAt.plus({ minutes: service.duration_minutes }).toUTC().toISO(),
    };
  });
}