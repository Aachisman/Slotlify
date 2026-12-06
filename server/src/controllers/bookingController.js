import { DateTime } from "luxon";
import config from "../config.js";
import AppError from "../utils/AppError.js";
import formatBooking from "../utils/formatBooking.js";
import { assertDateIsBookable } from "../utils/bookingWindow.js";
import { bookingFilterSchema } from "../validators/bookingValidators.js";
import { getAvailableSlots } from "../availability/getAvailableSlots.js";
import { findServiceById } from "../models/serviceModel.js";
import {
  createBooking,
  findBookingById,
  findBookingsByUser,
  findAllBookings,
  cancelBooking,
} from "../models/bookingModel.js";

// POST /api/bookings  (logged in)
export async function addBooking(req, res) {
  const { serviceId, startsAt, notes } = req.body;

  const service = await findServiceById(serviceId);
  if (!service || !service.is_active) {
    throw new AppError(404, "Service not found");
  }

  // Which clinic day is this? Check it's not in the past or too far ahead.
  const start = DateTime.fromISO(startsAt).setZone(config.businessTimeZone);
  const date = start.toISODate();
  assertDateIsBookable(date);

  // Check 1: the requested time must be one of the currently free slots.
  // This also enforces working hours, the 15-minute grid and "not in the past".
  const slots = await getAvailableSlots(service, date);
  const slot = slots.find((s) => DateTime.fromISO(s.startsAt).toMillis() === start.toMillis());
  if (!slot) {
    throw new AppError(409, "This time is not available. Please choose another slot");
  }

  // Check 2: the database's no-overlap rule. If two patients pass check 1
  // at the same moment, only the first insert succeeds.
  let row;
  try {
    row = await createBooking({
      userId: req.user.id,
      serviceId,
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      notes,
    });
  } catch (err) {
    // 23P01 = PostgreSQL "exclusion constraint violation"
    // 40P01 = PostgreSQL "serialization failure"
    if (err.code === "23P01" || err.code === "40P01") {
      throw new AppError(409, "Sorry, this slot was just booked by someone else");
    }
    throw err;
  }

  res.status(201).json({ booking: formatBooking(row) });
}

// GET /api/bookings/me  (logged in)
export async function listMyBookings(req, res) {
  const rows = await findBookingsByUser(req.user.id);
  res.json({ bookings: rows.map((row) => formatBooking(row)) });
}

// GET /api/bookings?date=2026-12-07&status=confirmed  (admin)
export async function listAllBookings(req, res) {
  const result = bookingFilterSchema.safeParse(req.query);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new AppError(400, `${issue.path.join(".")}: ${issue.message}`);
  }
  const { date, status } = result.data;

  let from = null;
  let to = null;
  if (date) {
    const dayStart = DateTime.fromISO(date, { zone: config.businessTimeZone }).startOf("day");
    from = dayStart.toJSDate();
    to = dayStart.plus({ days: 1 }).toJSDate();
  }

  const rows = await findAllBookings({ from, to, status: status ?? null });
  res.json({ bookings: rows.map((row) => formatBooking(row, { includeUser: true })) });
}

// PATCH /api/bookings/:id/cancel  (the patient who booked it, or an admin)
export async function cancelMyBooking(req, res) {
  const booking = await findBookingById(req.params.id);
  const isAdmin = req.user.role === "admin";

  // Patients get "not found" for other people's bookings,
  // so they can't discover which booking IDs exist.
  if (!booking || (!isAdmin && booking.user_id !== req.user.id)) {
    throw new AppError(404, "Booking not found");
  }
  if (booking.status === "cancelled") {
    throw new AppError(409, "This booking is already cancelled");
  }
  if (booking.starts_at <= new Date()) {
    throw new AppError(409, "Past appointments cannot be cancelled");
  }

  const updated = await cancelBooking(booking.id);
  res.json({ booking: formatBooking(updated, { includeUser: isAdmin }) });
}