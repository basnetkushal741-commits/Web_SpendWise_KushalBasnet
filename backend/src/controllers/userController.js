import { AppError } from "../utils/AppError.js";
import { ROLES } from "../utils/constants.js";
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
