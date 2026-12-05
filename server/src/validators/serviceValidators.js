import { z } from "zod";

const price = z
  .number({ error: "must be a number" })
  .min(0, "cannot be negative")
  .max(99999999.99, "is too large")
  .refine((value) => Number.isInteger(Math.round(value * 100 * 1e6) / 1e6), {
    message: "can have at most 2 decimal places",
  });

export const createServiceSchema = z.object({
  name: z.string({ error: "is required" }).trim().min(2, "must be at least 2 characters").max(100),
  description: z.string().trim().max(500).default(""),
  durationMinutes: z
    .number({ error: "is required" })
    .int("must be a whole number")
    .min(5, "must be at least 5 minutes")
    .max(480, "must be at most 480 minutes"),
  price,
});

export const updateServiceSchema = createServiceSchema
  .extend({
    description: z.string().trim().max(500),
    durationMinutes: z
      .number({ error: "must be a number" })
      .int("must be a whole number")
      .min(5, "must be at least 5 minutes")
      .max(480, "must be at most 480 minutes"),
    price: z
      .number({ error: "must be a number" })
      .min(0, "cannot be negative")
      .max(99999999.99, "is too large")
      .refine((value) => Number.isInteger(Math.round(value * 100 * 1e6) / 1e6), {
        message: "can have at most 2 decimal places",
      }),
    isActive: z.boolean({ error: "must be true or false" }),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "send at least one field to update",
  });

export const serviceSearchSchema = z.object({
  search: z.string().trim().max(100, "is too long").optional(),
});
export const slotQuerySchema = z.object({
  date: z.iso.date({ error: "must be a date like 2026-12-07" }),
});