import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createExpensesTable } from "../models/expenseModel.js";
import { createBudgetsTable } from "../models/budgetModel.js";
import { createCategoriesTable } from "../models/categoryModel.js";
import { createGoalsTable } from "../models/goalModel.js";
import {
  createResourcesTable,
  seedResources,
} from "../models/resourceModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createExpensesTable();
  await createBudgetsTable();
  await createCategoriesTable();
  await createGoalsTable();
  await createResourcesTable();
  await seedResources();
  await seedAdmin();
}
