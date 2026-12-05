import { Router } from "express";
import validate from "../middleware/validate.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { updateWorkingHoursSchema } from "../validators/workingHoursValidators.js";
import { getWorkingHours, updateWorkingHours } from "../controllers/workingHoursController.js";

const router = Router();

router.get("/", getWorkingHours);
router.put("/", requireAuth, requireAdmin, validate(updateWorkingHoursSchema), updateWorkingHours);

export default router;