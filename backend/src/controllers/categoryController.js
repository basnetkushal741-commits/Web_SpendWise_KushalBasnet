import { AppError } from "../utils/AppError.js";
import { validateCategory } from "../utils/validator.js";
import * as Category from "../models/categoryModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid category id", 400);
  }
  return id;
}

// everyone who is logged in can read the list
export async function getCategories(req, res) {
  res.json(await Category.findAll());
}

// create, update and delete are admin only (see categoryRoutes)
export async function createCategory(req, res) {
  const error = validateCategory(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  if (await Category.findByName(name)) {
    throw new AppError("Category already exists", 409);
  }
  const category = await Category.create(name, req.body.color);
  res.status(201).json(category);
}

export async function updateCategory(req, res) {
  const id = parseId(req.params.id);
  const error = validateCategory(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const sameName = await Category.findByName(name);
  if (sameName && sameName.id !== id) {
    throw new AppError("Category already exists", 409);
  }
  const category = await Category.update(id, name, req.body.color);
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  res.json(category);
}

export async function deleteCategory(req, res) {
  const id = parseId(req.params.id);
  const category = await Category.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  if (category.expense_count > 0 || category.budget_count > 0) {
    throw new AppError(
      `Category is used by ${category.expense_count} expense(s) and ${category.budget_count} budget(s)`,
      409,
    );
  }
  await Category.remove(id);
  res.json({ message: "Category deleted", category });
}
