import config from "../config.js";
import AppError from "./AppError.js";
import { DateTime } from "luxon";
// Throws if a date like "2026-12-07" is in the past or too far ahead.
// "Today" is worked out in clinic time, not server time.
export function assertDateIsBookable(date) {
  const today = DateTime.now().setZone(config.businessTimeZone).startOf("day");
  const requested = DateTime.fromISO(date, { zone: config.businessTimeZone });

  if (requested < today) {
    throw new AppError(400, "date cannot be in the past");
  }
  if (requested > today.plus({ days: config.maxDaysAhead })) {
    throw new AppError(400, `you can book at most ${config.maxDaysAhead} days ahead`);
  }
}