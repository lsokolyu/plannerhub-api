import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import * as authRepo from "../repositories/authRepo.js";
import { createError } from "../middleware/errorHandler.js";

const signupSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export async function signup(body) {
  const result = signupSchema.safeParse(body);
  if (!result.success) {
    throw createError(400, result.error.errors[0].message);
  }
  const { username, email, password } = result.data;

  const existing = await authRepo.findUserByEmail(email);
  if (existing) throw createError(409, "Email already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await authRepo.createUser({ username, email, passwordHash, role: "user" });

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function login(body) {
  const result = loginSchema.safeParse(body);
  if (!result.success) {
    throw createError(400, result.error.errors[0].message);
  }
  const { email, password } = result.data;

  const user = await authRepo.findUserByEmail(email);
  if (!user) throw createError(401, "Invalid credentials");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw createError(401, "Invalid credentials");

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );

  return {
    token,
    user: { id: user.id, username: user.username, role: user.role },
  };
}
