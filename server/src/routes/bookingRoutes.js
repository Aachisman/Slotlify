import { Router } from "express";
import validate from "../middleware/validate.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { idParamSchema } from "../validators/commonValidators.js";
import { createBookingSchema } from "../validators/bookingValidators.js";
import {
  addBooking,
  listMyBookings,
  listAllBookings,
  cancelMyBooking,
} from "../controllers/bookingController.js";

const router = Router();

// Every booking route needs a logged-in user.
router.use(requireAuth);

router.post("/", validate(createBookingSchema), addBooking);
router.get("/me", listMyBookings);
router.get("/", requireAdmin, listAllBookings);
router.patch("/:id/cancel", validate(idParamSchema, "params"), cancelMyBooking);

export default router;