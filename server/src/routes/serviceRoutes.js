import { Router } from "express";
import validate from "../middleware/validate.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { idParamSchema } from "../validators/commonValidators.js";
import { createServiceSchema, updateServiceSchema } from "../validators/serviceValidators.js";
import {
  listServices,
  listAllServices,
  getService,
  addService,
  editService,
} from "../controllers/serviceController.js";
import { getServiceSlots } from "../controllers/serviceController.js";

const router = Router();

// Public
router.get("/", listServices);

// Admin only. 
router.get("/all", requireAuth, requireAdmin, listAllServices);
router.post("/", requireAuth, requireAdmin, validate(createServiceSchema), addService);
router.patch(
  "/:id",
  requireAuth,
  requireAdmin,
  validate(idParamSchema, "params"),
  validate(updateServiceSchema),
  editService,
);

// Public
router.get("/:id", validate(idParamSchema, "params"), getService);
router.get("/:id/slots", validate(idParamSchema, "params"), getServiceSlots);
export default router;