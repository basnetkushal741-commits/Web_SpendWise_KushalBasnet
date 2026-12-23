
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function passwordError(password) {
  if (typeof password !== "string") return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  return null;
}

export function nameError(name) {
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (name.trim().length > 100) return "Name must be at most 100 characters";
  return null;
}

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
  // the controller checks that the category exists in the database
  if (typeof category !== "string" || !category.trim()) {
    return "Category is required";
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

export function validateProfile(body) {
  return nameError(body?.name);
}

export function validatePasswordChange(body) {
  const { currentPassword, newPassword } = body ?? {};
  if (typeof currentPassword !== "string" || !currentPassword) {
    return "Current password is required";
  }
  return passwordError(newPassword);
}

export function validateCategory(body) {
  const { name, color } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Category name must be at least 2 characters";
  }
  if (name.trim().length > 30) {
    return "Category name must be at most 30 characters";
  }
  if (typeof color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(color)) {
    return "Color must look like #A7F3D0";
  }
  return null;
}

export function validateBudget(body) {
  const { category, month, amount } = body ?? {};
  if (typeof category !== "string" || !category.trim()) {
    return "Category is required";
  }
  if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return "Month must look like 2026-12";
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "Budget must be a number greater than 0";
  }
  if (amount > MAX_AMOUNT) return "Budget is too large";
  if (Math.round(amount * 100) / 100 !== amount) {
    return "Budget can have at most 2 decimal places";
  }
  return null;
}

export const RESOURCE_CATEGORIES = [
  "Budgeting",
  "Saving",
  "Templates",
  "Student Tips",
];

function validateMoneyValue(value, label, { allowZero = false } = {}) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return `${label} must be a valid number`;
  }
  if (allowZero ? value < 0 : value <= 0) {
    return allowZero
      ? `${label} cannot be negative`
      : `${label} must be greater than 0`;
  }
  if (value > MAX_AMOUNT) return `${label} is too large`;
  if (Math.round(value * 100) / 100 !== value) {
    return `${label} can have at most 2 decimal places`;
  }
  return null;
}

export function validateGoal(body) {
  const { title, target_amount, saved_amount, deadline, note } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    return "Goal title must be at least 2 characters";
  }
  if (title.trim().length > 100) {
    return "Goal title must be at most 100 characters";
  }
  const targetErr = validateMoneyValue(target_amount, "Target amount");
  if (targetErr) return targetErr;
  if (saved_amount !== undefined && saved_amount !== null) {
    const savedErr = validateMoneyValue(saved_amount, "Saved amount", {
      allowZero: true,
    });
    if (savedErr) return savedErr;
  }
  if (deadline !== undefined && deadline !== null && deadline !== "") {
    if (!isValidDate(deadline)) {
      return "Deadline must be a valid date (YYYY-MM-DD)";
    }
  }
  if (note !== undefined && note !== null) {
    if (typeof note !== "string" || note.length > 255) {
      return "Note must be text of at most 255 characters";
    }
  }
  return null;
}

export function validateContribution(body) {
  return validateMoneyValue(body?.amount, "Contribution amount");
}

export function validateResource(body) {
  const { title, summary, category } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 3) {
    return "Title must be at least 3 characters";
  }
  if (title.trim().length > 120) {
    return "Title must be at most 120 characters";
  }
  if (typeof summary !== "string" || summary.trim().length < 10) {
    return "Summary must be at least 10 characters";
  }
  if (summary.trim().length > 400) {
    return "Summary must be at most 400 characters";
  }
  if (!RESOURCE_CATEGORIES.includes(category)) {
    return `Category must be one of: ${RESOURCE_CATEGORIES.join(", ")}`;
  }
  return null;
}
