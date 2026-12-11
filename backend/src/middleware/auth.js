import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError, asyncHandler } from "../utils/errors.js";
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new HttpError(401, "Authentication required");
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
  const user = await User.findById(decoded.sub).select("_id name email role");
  if (!user) throw new HttpError(401, "User no longer exists");
  req.user = user;
  next();
});
export const requireAdmin = (req, res, next) =>
  req.user?.role === "admin"
    ? next()
    : next(new HttpError(403, "Admin access required"));
