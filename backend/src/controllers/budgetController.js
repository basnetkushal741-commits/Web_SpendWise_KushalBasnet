import { AppError } from "../utils/AppError.js";
import { validateBudget } from "../utils/validator.js";
import * as Budget from "../models/budgetModel.js";
import * as Category from "../models/categoryModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid budget id", 400);
  }
  return id;
}

const isAdmin = (user) => user.role === "admin";

async function checkInput(body) {
  const error = validateBudget(body);
  if (error) {
    throw new AppError(error, 400);
  }
  const category = await Category.findByName(body.category);
  if (!category) {
    throw new AppError("Category does not exist", 400);
  }
  return { category: category.name, month: body.month, amount: body.amount };
}

// RBAC rules for budgets
// user : create, read, update and delete only their own budgets
// admin: can also read every user's budgets (?scope=all) and delete any budget,
//        but cannot edit another user's budget
export async function getBudgets(req, res) {
  const { month, scope } = req.query;
  let userId = req.user.id;
  if (scope === "all") {
    if (!isAdmin(req.user)) {
      throw new AppError("Only admins can view all users' budgets", 403);
    }
    userId = undefined;
  }
  if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new AppError("Month must look like 2026-12", 400);
  }
  res.json(await Budget.findAll({ userId, month }));
}

export async function getBudgetById(req, res) {
  const budget = await Budget.findById(parseId(req.params.id));
  if (!budget) {
    throw new AppError("Budget not found", 404);
  }
  if (budget.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only view your own budgets", 403);
  }
  res.json(budget);
}

export async function createBudget(req, res) {
  const data = await checkInput(req.body);
  const budget = await Budget.create({ userId: req.user.id, ...data });
  res.status(201).json(budget);
}

export async function updateBudget(req, res) {
  const id = parseId(req.params.id);
  const existing = await Budget.findById(id);
  if (!existing) {
    throw new AppError("Budget not found", 404);
  }
  if (existing.user_id !== req.user.id) {
    throw new AppError("You can only edit your own budgets", 403);
  }
  const data = await checkInput(req.body);
  res.json(await Budget.update(id, data));
}

export async function deleteBudget(req, res) {
  const id = parseId(req.params.id);
  const existing = await Budget.findById(id);
  if (!existing) {
    throw new AppError("Budget not found", 404);
  }
  if (existing.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only delete your own budgets", 403);
  }
  const budget = await Budget.remove(id);
  res.json({ message: "Budget deleted", budget });
}
