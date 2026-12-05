import formatWorkingHours from "../utils/formatWorkingHours.js";
import { findWorkingHours, replaceWorkingHours } from "../models/workingHoursModel.js";

// GET /api/working-hours  (public)
export async function getWorkingHours(req, res) {
  const rows = await findWorkingHours();
  res.json({ workingHours: formatWorkingHours(rows) });
}

// PUT /api/working-hours  (admin)
export async function updateWorkingHours(req, res) {
  await replaceWorkingHours(req.body.days);
  const rows = await findWorkingHours();
  res.json({ workingHours: formatWorkingHours(rows) });
}