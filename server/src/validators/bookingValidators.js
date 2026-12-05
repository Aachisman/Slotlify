import { z } from "zod";

export const createBookingSchema = z.object({
  serviceId: z.uuid("must be a valid ID"),
  // The exact startsAt value from the slots endpoint, e.g. "2026-12-07T03:30:00.000Z"
  startsAt: z.iso.datetime({ offset: true, error: "must be a date-time like 2026-12-07T03:30:00.000Z" }),
  notes: z.string().trim().max(500, "must be at most 500 characters").default(""),
});

// For GET /api/bookings?date=2026-12-07&status=confirmed (admin)
export const bookingFilterSchema = z.object({
  date: z.iso.date({ error: "must be a date like 2026-12-07" }).optional(),
  status: z.enum(["confirmed", "cancelled"], { error: "must be confirmed or cancelled" }).optional(),
});