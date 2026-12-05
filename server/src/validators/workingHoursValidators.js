import { z } from "zod";


const time = z
  .string({ error: "is required" })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "must be a time like 09:00 or 18:30");

const openDay = z
  .object({
    weekday: z
      .number({ error: "is required" })
      .int()
      .min(1, "must be 1 (Monday) to 7 (Sunday)")
      .max(7, "must be 1 (Monday) to 7 (Sunday)"),
    start: time,
    end: time,
  })
 
  .refine((day) => day.end > day.start, {
    message: "end must be later than start",
    path: ["end"],
  });


export const updateWorkingHoursSchema = z.object({
  days: z
    .array(openDay, { error: "must be a list" })
    .max(7)
    .refine(
      (days) => new Set(days.map((d) => d.weekday)).size === days.length,
      { message: "each weekday can appear only once" },
    ),
});