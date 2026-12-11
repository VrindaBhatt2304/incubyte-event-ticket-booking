import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError, asyncHandler } from "../utils/errors.js";
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});
const tokenFor = (u) =>
  jwt.sign({ sub: u.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email }))
    throw new HttpError(409, "Email already registered");
  let user;
  try {
    user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "user",
    });
  } catch (e) {
    if (e.code === 11000) throw new HttpError(409, "Email already registered");
    throw e;
  }
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
});
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash)))
    throw new HttpError(401, "Invalid email or password");
  res.json({ token: tokenFor(user), user: publicUser(user) });
});
export const me = asyncHandler(async (req, res) =>
  res.json({ user: publicUser(req.user) }),
);
