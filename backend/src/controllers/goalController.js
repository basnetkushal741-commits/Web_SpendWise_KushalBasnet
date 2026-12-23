import { AppError } from "../utils/AppError.js";
import { validateGoal, validateContribution } from "../utils/validator.js";
import * as Goal from "../models/goalModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid goal id", 400);
  }
  return id;
}

const isAdmin = (user) => user.role === "admin";

export async function getGoals(req, res) {
  const { scope } = req.query;
  let userId = req.user.id;
  if (scope === "all") {
    if (!isAdmin(req.user)) {
      throw new AppError("Only admins can view all users' goals", 403);
    }
    userId = undefined;
  }
  res.json(await Goal.findAll({ userId }));
}

export async function getGoalById(req, res) {
  const goal = await Goal.findById(parseId(req.params.id));
  if (!goal) {
    throw new AppError("Goal not found", 404);
  }
  if (goal.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only view your own goals", 403);
  }
  res.json(goal);
}

export async function createGoal(req, res) {
  const error = validateGoal(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, target_amount, saved_amount, deadline, note } = req.body;
  const goal = await Goal.create({
    userId: req.user.id,
    title: title.trim(),
    targetAmount: target_amount,
    savedAmount: saved_amount ?? 0,
    deadline: deadline || null,
    note: (note ?? "").trim(),
  });
  res.status(201).json(goal);
}

export async function updateGoal(req, res) {
  const id = parseId(req.params.id);
  const existing = await Goal.findById(id);
  if (!existing) {
    throw new AppError("Goal not found", 404);
  }
  if (existing.user_id !== req.user.id) {
    throw new AppError("You can only edit your own goals", 403);
  }
  const error = validateGoal(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, target_amount, saved_amount, deadline, note } = req.body;
  const goal = await Goal.update(id, {
    title: title.trim(),
    targetAmount: target_amount,
    savedAmount: saved_amount ?? existing.saved_amount,
    deadline: deadline || null,
    note: (note ?? "").trim(),
  });
  res.json(goal);
}

export async function contributeToGoal(req, res) {
  const id = parseId(req.params.id);
  const existing = await Goal.findById(id);
  if (!existing) {
    throw new AppError("Goal not found", 404);
  }
  if (existing.user_id !== req.user.id) {
    throw new AppError("You can only add savings to your own goals", 403);
  }
  const error = validateContribution(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const goal = await Goal.contribute(id, req.body.amount);
  res.json({ message: "Contribution added", goal });
}

export async function deleteGoal(req, res) {
  const id = parseId(req.params.id);
  const existing = await Goal.findById(id);
  if (!existing) {
    throw new AppError("Goal not found", 404);
  }
  if (existing.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only delete your own goals", 403);
  }
  const goal = await Goal.remove(id);
  res.json({ message: "Goal deleted", goal });
}
