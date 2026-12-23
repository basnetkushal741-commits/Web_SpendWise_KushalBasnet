import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateProfile,
  validatePasswordChange,
} from "../utils/validator.js";
import { clearCookieOptions, COOKIE_NAME } from "../utils/token.js";
import * as User from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";

export function getProfile(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const error = validateProfile(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const user = await User.updateName(req.user.id, req.body.name.trim());
  res.json({ message: "Profile updated", user });
}

export async function changePassword(req, res) {
  const error = validatePasswordChange(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const account = await User.findWithPassword(req.user.id);
  const matches = await bcrypt.compare(
    req.body.currentPassword,
    account.password_hash,
  );
  if (!matches) {
    throw new AppError("Current password is wrong", 400);
  }
  await User.updatePassword(
    req.user.id,
    await bcrypt.hash(req.body.newPassword, 10),
  );
  res.json({ message: "Password changed" });
}

// uploads or replaces the profile picture
export async function updateAvatar(req, res) {
  if (!req.file) {
    throw new AppError("Choose an image to upload", 400);
  }
  const newPath = `avatars/${req.file.filename}`;
  const oldPath = req.user.avatar_path;
  try {
    const user = await User.setAvatar(req.user.id, newPath);
    await removeUpload(oldPath);
    res.json({ message: "Profile picture updated", user });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

// users must keep a picture (they can only replace it), admins may remove it
export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError("A profile picture is required for users", 400);
  }
  const oldPath = req.user.avatar_path;
  const user = await User.setAvatar(req.user.id, null);
  await removeUpload(oldPath);
  res.json({ message: "Profile picture removed", user });
}

// deletes the logged-in user's own account (needs the password)
export async function deleteAccount(req, res) {
  if (req.user.role === "admin") {
    throw new AppError("The admin account cannot be deleted", 403);
  }
  const account = await User.findWithPassword(req.user.id);
  const matches =
    typeof req.body?.password === "string" &&
    (await bcrypt.compare(req.body.password, account.password_hash));
  if (!matches) {
    throw new AppError("Password is wrong", 400);
  }
  const files = await User.removeUser(req.user.id);
  await Promise.all(files.map(removeUpload));
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Account deleted" });
}
