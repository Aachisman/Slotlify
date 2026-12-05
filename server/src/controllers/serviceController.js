import { DateTime } from "luxon";
import config from "../config.js";
import AppError from "../utils/AppError.js";
import formatService from "../utils/formatService.js";
import {
  findActiveServices,
  findAllServices,
  findServiceById,
  createService,
  updateService,
} from "../models/serviceModel.js";
import { serviceSearchSchema, slotQuerySchema } from "../validators/serviceValidators.js";
import { getAvailableSlots } from "../availability/getAvailableSlots.js";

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

// GET /api/services/:id/slots?date=2026-12-07  (public)
export async function getServiceSlots(req, res) {
  const result = slotQuerySchema.safeParse(req.query);
  if (!result.success) {
    throw new AppError(400, `date: ${result.error.issues[0].message}`);
  }
  const { date } = result.data;

  // Compare dates in clinic time, not server time.
  const today = DateTime.now().setZone(config.businessTimeZone).startOf("day");
  const requested = DateTime.fromISO(date, { zone: config.businessTimeZone });

  if (requested < today) {
    throw new AppError(400, "date cannot be in the past");
  }
  if (requested > today.plus({ days: config.maxDaysAhead })) {
    throw new AppError(400, `you can book at most ${config.maxDaysAhead} days ahead`);
  }

  const service = await findServiceById(req.params.id);
  if (!service || !service.is_active) {
    throw new AppError(404, "Service not found");
  }

  const slots = await getAvailableSlots(service, date);

  res.json({
    date,
    timeZone: config.businessTimeZone,
    service: formatService(service),
    slots,
  });
}