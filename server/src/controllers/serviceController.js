import AppError from "../utils/AppError.js";
import formatService from "../utils/formatService.js";
import {
  findActiveServices,
  findAllServices,
  findServiceById,
  createService,
  updateService,
} from "../models/serviceModel.js";
import { serviceSearchSchema } from "../validators/serviceValidators.js";


export async function listServices(req, res) {
  const result = serviceSearchSchema.safeParse(req.query);
  if (!result.success) {
    throw new AppError(400, `search: ${result.error.issues[0].message}`);
  }

  const rows = await findActiveServices(result.data.search);
  res.json({ services: rows.map(formatService) });
}

// GET /api/services/all  (admin: includes inactive)
export async function listAllServices(req, res) {
  const rows = await findAllServices();
  res.json({ services: rows.map(formatService) });
}

// GET /api/services/:id  (public: only if active)
export async function getService(req, res) {
  const row = await findServiceById(req.params.id);
  if (!row || !row.is_active) {
    throw new AppError(404, "Service not found");
  }
  res.json({ service: formatService(row) });
}

// POST /api/services  (admin)
export async function addService(req, res) {
  const row = await createService(req.body);
  res.status(201).json({ service: formatService(row) });
}

// PATCH /api/services/:id  (admin)
export async function editService(req, res) {
  const row = await updateService(req.params.id, req.body);
  if (!row) {
    throw new AppError(404, "Service not found");
  }
  res.json({ service: formatService(row) });
}