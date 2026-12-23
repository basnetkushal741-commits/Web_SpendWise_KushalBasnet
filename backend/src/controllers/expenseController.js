import { AppError } from "../utils/AppError.js";
import { validateExpense } from "../utils/validator.js";
import * as Expense from "../models/expenseModel.js";
import * as Category from "../models/categoryModel.js";
import { removeUpload, uploadPath } from "../utils/files.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid expense id", 400);
  }
  return id;
}

async function checkCategory(name) {
  if (!(await Category.findByName(name))) {
    throw new AppError("Category does not exist", 400);
  }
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
  await checkCategory(category);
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
  await checkCategory(category);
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
  await removeUpload(expense.receipt_path);
  res.json({ message: "Expense deleted", expense });
}

// ----- receipt file (image or PDF), only the owner can add or remove it -----
async function ownExpense(req) {
  const expense = await Expense.findById(parseId(req.params.id));
  if (!expense) {
    throw new AppError("Expense not found", 404);
  }
  if (expense.user_id !== req.user.id) {
    throw new AppError("You can only change your own expenses", 403);
  }
  return expense;
}

export async function uploadReceipt(req, res) {
  const newPath = req.file ? `receipts/${req.file.filename}` : null;
  try {
    const expense = await ownExpense(req);
    if (!req.file) {
      throw new AppError("Choose a file to upload", 400);
    }
    const updated = await Expense.setReceipt(expense.id, newPath);
    await removeUpload(expense.receipt_path);
    res.json({ message: "Receipt uploaded", expense: updated });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteReceipt(req, res) {
  const expense = await ownExpense(req);
  if (!expense.receipt_path) {
    throw new AppError("This expense has no receipt", 404);
  }
  const updated = await Expense.setReceipt(expense.id, null);
  await removeUpload(expense.receipt_path);
  res.json({ message: "Receipt removed", expense: updated });
}

// owner or admin can open the receipt
export async function downloadReceipt(req, res) {
  const expense = await Expense.findById(parseId(req.params.id));
  if (!expense) {
    throw new AppError("Expense not found", 404);
  }
  if (expense.user_id !== req.user.id && !isAdmin(req.user)) {
    throw new AppError("You can only view your own receipts", 403);
  }
  if (!expense.receipt_path) {
    throw new AppError("This expense has no receipt", 404);
  }
  res.sendFile(uploadPath(expense.receipt_path));
}
