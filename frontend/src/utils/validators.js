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

  if (!category) {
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

export function validateProfileName(name) {
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  if (name.trim().length > 100) return "Name must be at most 100 characters";
  return "";
}

export function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password needs at least one letter and one number";
  }
  return "";
}

export function validateBudget({ category, month, amount }) {
  const errors = {};
  if (!category) errors.category = "Choose a category";
  if (!month) errors.month = "Choose a month";
  const value = Number(amount);
  if (String(amount).trim() === "" || Number.isNaN(value)) {
    errors.amount = "Enter an amount";
  } else if (value <= 0) {
    errors.amount = "Budget must be greater than 0";
  } else if (value > 10000000) {
    errors.amount = "Budget is too large";
  } else if (Math.round(value * 100) / 100 !== value) {
    errors.amount = "Use at most 2 decimal places";
  }
  return errors;
}

export function validateCategory({ name, color }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  else if (name.trim().length > 30) errors.name = "Name must be at most 30 characters";
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) errors.color = "Pick a colour";
  return errors;
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// returns an error text, or "" when the file is fine
export function checkImageFile(file) {
  if (!IMAGE_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP image";
  if (file.size > 2 * 1024 * 1024) return "The image must be smaller than 2 MB";
  return "";
}

export function checkReceiptFile(file) {
  if (![...IMAGE_TYPES, "application/pdf"].includes(file.type)) {
    return "Choose a JPG, PNG, WebP or PDF file";
  }
  if (file.size > 5 * 1024 * 1024) return "The file must be smaller than 5 MB";
  return "";
}

export function checkDocumentFile(file) {
  if (file.type !== "application/pdf") return "Choose a PDF file";
  if (file.size > 10 * 1024 * 1024) return "The PDF must be smaller than 10 MB";
  return "";
}

export function validateGoal({ title, target_amount, saved_amount, deadline, note }) {
  const errors = {};
  if (title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters";
  } else if (title.trim().length > 100) {
    errors.title = "Title must be at most 100 characters";
  }
  const target = Number(target_amount);
  if (String(target_amount).trim() === "" || Number.isNaN(target)) {
    errors.target_amount = "Enter a target amount";
  } else if (target <= 0) {
    errors.target_amount = "Target must be greater than 0";
  } else if (target > 10000000) {
    errors.target_amount = "Target is too large";
  } else if (Math.round(target * 100) / 100 !== target) {
    errors.target_amount = "Use at most 2 decimal places";
  }
  if (String(saved_amount ?? "").trim() !== "") {
    const saved = Number(saved_amount);
    if (Number.isNaN(saved) || saved < 0) {
      errors.saved_amount = "Saved amount cannot be negative";
    } else if (saved > 10000000) {
      errors.saved_amount = "Saved amount is too large";
    } else if (Math.round(saved * 100) / 100 !== saved) {
      errors.saved_amount = "Use at most 2 decimal places";
    }
  }
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    errors.deadline = "Choose a valid date";
  }
  if ((note ?? "").length > 255) {
    errors.note = "Note must be at most 255 characters";
  }
  return errors;
}

export function validateContribution(amount) {
  const value = Number(amount);
  if (String(amount).trim() === "" || Number.isNaN(value)) {
    return "Enter an amount to add";
  }
  if (value <= 0) return "Amount must be greater than 0";
  if (value > 10000000) return "Amount is too large";
  if (Math.round(value * 100) / 100 !== value) {
    return "Use at most 2 decimal places";
  }
  return "";
}

export function validateResource({ title, summary, category }) {
  const errors = {};
  if (title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  } else if (title.trim().length > 120) {
    errors.title = "Title must be at most 120 characters";
  }
  if (summary.trim().length < 10) {
    errors.summary = "Summary must be at least 10 characters";
  } else if (summary.trim().length > 400) {
    errors.summary = "Summary must be at most 400 characters";
  }
  if (!category) errors.category = "Choose a category";
  return errors;
}
