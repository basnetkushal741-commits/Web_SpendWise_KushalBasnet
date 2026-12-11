import { AppError } from "../utils/AppError.js";
import { validateExpense } from "../utils/validator.js";
import * as Expense from "../models/expenseModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid expense id", 400);
  }
  return id;
}

const isAdmin = (user) => user.role === "admin";

// RBAC rules for expenses
// user : create, read, update and delete only their own expenses
// admin: also read every user's expenses and delete any expense,
//        but an admin cannot edit another user's expense
export async function getExpenses(req, res) {
  const { category, search, scope } = req.query;
  let userId = req.user.id;

  if (scope === "all") {
    if (!isAdmin(req.user)) {
      throw new AppError("Only admins can view all users' expenses", 403);
    }
    userId = undefined;
  }

  res.json(await Expense.findAll({ userId, category, search }));
}

export async function getExpenseById(req, res) {
  const expense = await Expense.findById(parseId(req.params.id));
  if (!expense) {
    throw new AppError("Expense not found", 404);
  }
  if (expense.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only view your own expenses", 403);
  }
  res.json(expense);
}

export async function createExpense(req, res) {
  const error = validateExpense(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, amount, category, expense_date, note } = req.body;
  const expense = await Expense.create({
    userId: req.user.id,
    title: title.trim(),
    amount,
    category,
    expenseDate: expense_date ?? null,
    note: (note ?? "").trim(),
  });
  res.status(201).json(expense);
}

export async function updateExpense(req, res) {
  const id = parseId(req.params.id);
  const existing = await Expense.findById(id);
  if (!existing) {
    throw new AppError("Expense not found", 404);
  }
  if (existing.user_id !== req.user.id) {
    throw new AppError("You can only edit your own expenses", 403);
  }
  const error = validateExpense(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, amount, category, expense_date, note } = req.body;
  const expense = await Expense.update(id, {
    title: title.trim(),
    amount,
    category,
    expenseDate: expense_date ?? null,
    note: (note ?? "").trim(),
  });
  res.json(expense);
}

export async function deleteExpense(req, res) {
  const id = parseId(req.params.id);
  const existing = await Expense.findById(id);
  if (!existing) {
    throw new AppError("Expense not found", 404);
  }
  if (existing.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only delete your own expenses", 403);
  }
  const expense = await Expense.remove(id);
  res.json({ message: "Expense deleted", expense });
}
