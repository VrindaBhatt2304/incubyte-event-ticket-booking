import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDB } from "../config/db.js";
if (
  !process.env.ADMIN_EMAIL ||
  !process.env.ADMIN_PASSWORD ||
  process.env.ADMIN_PASSWORD.length < 12
) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) in .env");
  process.exit(1);
}
try {
  await connectDB();
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "admin";
    existing.passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await existing.save();
  } else
    await User.create({
      name: "Administrator",
      email,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: "admin",
    });
  console.log("Admin account ready:", email);
} finally {
  await mongoose.disconnect();
}
