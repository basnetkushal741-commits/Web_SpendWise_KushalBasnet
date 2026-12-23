import { AppError } from "../utils/AppError.js";
import { ROLES } from "../utils/constants.js";
import { removeUpload } from "../utils/files.js";
import * as User from "../models/userModel.js";

// admin only (see userRoutes and server.js)
export async function getUsers(req, res) {
  res.json(await User.findAllWithStats());
}

export async function changeRole(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  const { role } = req.body ?? {};
  if (!ROLES.includes(role)) {
    throw new AppError(`Role must be one of: ${ROLES.join(", ")}`, 400);
  }
  if (id === req.user.id) {
    throw new AppError("You cannot change your own role", 400);
  }
  const user = await User.updateRole(id, role);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json(user);
}

// an admin can delete any normal user (not themselves, not another admin)
export async function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  if (id === req.user.id) {
    throw new AppError("You cannot delete your own account here", 400);
  }
  const target = await User.findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }
  if (target.role === "admin") {
    throw new AppError("Demote the admin before deleting the account", 400);
  }
  const files = await User.removeUser(id);
  await Promise.all(files.map(removeUpload));
  res.json({ message: "User deleted", user: target });
}
