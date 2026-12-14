import { EXPENSE_CATEGORIES } from "./constants.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (name.trim().length > 100) {
    return "Name must be at most 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (email.trim().length > 255) {
    return "Email must be at most 255 characters";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

const MAX_AMOUNT = 10000000;

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateExpense(body) {
  const { title, amount, category, expense_date, note } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    return "Title must be at least 2 characters";
  }
  if (title.trim().length > 100) {
    return "Title must be at most 100 characters";
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "Amount must be a number greater than 0";
  }
  if (amount > MAX_AMOUNT) {
    return "Amount is too large";
  }
  if (Math.round(amount * 100) / 100 !== amount) {
    return "Amount can have at most 2 decimal places";
  }
  if (!EXPENSE_CATEGORIES.includes(category)) {
    return `Category must be one of: ${EXPENSE_CATEGORIES.join(", ")}`;
  }
  if (expense_date !== undefined && expense_date !== null) {
    if (!isValidDate(expense_date)) {
      return "Date must be a valid date (YYYY-MM-DD)";
    }
    // one day of room so users in a different time zone are not blocked
    const latest = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    if (expense_date > latest) {
      return "Date cannot be in the future";
    }
  }
  if (note !== undefined && note !== null) {
    if (typeof note !== "string" || note.length > 255) {
      return "Note must be text of at most 255 characters";
    }
  }
  return null;
}
