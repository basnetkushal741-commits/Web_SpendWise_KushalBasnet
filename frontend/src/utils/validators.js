import { CATEGORY_NAMES } from "../constants/categories";
import { todayString } from "./format";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  agree,
}) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (name.trim().length > 100) {
    errors.name = "Name must be at most 100 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  } else if (email.trim().length > 255) {
    errors.email = "Email must be at most 255 characters";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password needs at least one letter and one number";
  }
  if (!errors.password && confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!agree) {
    errors.agree = "You must accept the Terms and Conditions";
  }
  return errors;
}

export function validateExpense({ title, amount, category, expense_date, note }) {
  const errors = {};
  if (title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters";
  } else if (title.trim().length > 100) {
    errors.title = "Title must be at most 100 characters";
  }

  const value = Number(amount);
  if (String(amount).trim() === "" || Number.isNaN(value)) {
    errors.amount = "Enter an amount";
  } else if (value <= 0) {
    errors.amount = "Amount must be greater than 0";
  } else if (value > 10000000) {
    errors.amount = "Amount is too large";
  } else if (Math.round(value * 100) / 100 !== value) {
    errors.amount = "Use at most 2 decimal places";
  }

  if (!CATEGORY_NAMES.includes(category)) {
    errors.category = "Choose a category";
  }
  if (!expense_date) {
    errors.expense_date = "Choose a date";
  } else if (expense_date > todayString()) {
    errors.expense_date = "Date cannot be in the future";
  }
  if (note.length > 255) {
    errors.note = "Note must be at most 255 characters";
  }
  return errors;
}
