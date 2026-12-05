import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";
import { findUserById } from "../models/userModel.js";


export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Please log in");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError(401, "Your session is invalid or has expired. Please log in again");
  }


  const user = await findUserById(payload.sub);
  if (!user) {
    throw new AppError(401, "Please log in");
  }
  req.user = user;
  next();
}


export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    throw new AppError(403, "Admins only");
  }
  next();
}