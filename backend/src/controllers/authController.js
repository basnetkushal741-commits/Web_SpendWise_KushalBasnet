import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";

// multipart/form-data: name, email, password and the avatar file.
// Every user must have a profile picture, so the file is required.
export async function register(req, res) {
  const avatarPath = req.file ? `avatars/${req.file.filename}` : null;
  try {
    const error = validateRegister(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    if (!avatarPath) {
      throw new AppError("Profile picture is required", 400);
    }
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const existing = await findByEmail(email);
    if (existing) {
      throw new AppError("Email already registered", 409);
    }
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await createUser(name, email, passwordHash, avatarPath);
    res.status(201).json({ message: "Registered successfully", user });
  } catch (error) {
    // the account was not created, so do not keep the uploaded picture
    await removeUpload(avatarPath);
    throw error;
  }
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_path: user.avatar_path,
    },
  });
}

export function me(req, res) {
  res.json({ user: req.user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
