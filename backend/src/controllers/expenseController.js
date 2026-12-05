import { expenses, generateId } from "../data/expenseData.js";
import { AppError } from "../utils/AppError.js";
import { validateExpense } from "../utils/validator.js";

export function getExpenses(req, res) {
  const { category } = req.query;

  if (category) {
    const filtered = expenses.filter(
      (e) => e.category.toLowerCase() === category.toLowerCase(),
    );
    return res.json(filtered);
  }
  res.json(expenses);
}

export function getExpenseById(req, res) {
  const id = Number(req.params.id);
  const expense = expenses.find((e) => e.id === id);

  if (!expense) {
    throw new AppError("Expense not found", 404);
  }
  res.json(expense);
}

export function createExpense(req, res) {
  const error = validateExpense(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, amount, category } = req.body;
  const newExpense = {
    id: generateId(),
    title: title.trim(),
    amount,
    category: category.trim(),
  };
  expenses.push(newExpense);
  res.status(201).json(newExpense);
}

export function updateExpense(req, res) {
  const id = Number(req.params.id);
  const expense = expenses.find((e) => e.id === id);

  if (!expense) {
    throw new AppError("Expense not found", 404);
  }
  const error = validateExpense(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { title, amount, category } = req.body;
  expense.title = title.trim();
  expense.amount = amount;
  expense.category = category.trim();
  res.json(expense);
}

export function deleteExpense(req, res) {
  const id = Number(req.params.id);
  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    throw new AppError("Expense not found", 404);
  }
  const removed = expenses.splice(index, 1)[0];
  res.json({ message: "Expense deleted", expense: removed });
}
