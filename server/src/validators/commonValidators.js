import { z } from "zod";

// For routes like /api/services/:id
export const idParamSchema = z.object({
  id: z.uuid("must be a valid ID"),
});