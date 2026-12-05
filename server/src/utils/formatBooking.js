import { DateTime } from "luxon";
import config from "../config.js";

// Database row → API shape. Patient details are included only for admins.
function formatBooking(row, { includeUser = false } = {}) {
  const local = DateTime.fromJSDate(row.starts_at).setZone(config.businessTimeZone);

  const booking = {
    id: row.id,
    status: row.status,
    startsAt: row.starts_at.toISOString(),
    endsAt: row.ends_at.toISOString(),
    date: local.toISODate(), // "2026-12-07" in clinic time, for display
    time: local.toFormat("HH:mm"), // "09:30" in clinic time, for display
    notes: row.notes,
    createdAt: row.created_at,
    service: {
      id: row.service_id,
      name: row.service_name,
      durationMinutes: row.service_duration,
      price: Number(row.service_price),
    },
  };

  if (includeUser) {
    booking.patient = {
      id: row.user_id,
      fullName: row.user_name,
      email: row.user_email,
      phoneNumber: row.user_phone,
    };
  }

  return booking;
}

export default formatBooking;