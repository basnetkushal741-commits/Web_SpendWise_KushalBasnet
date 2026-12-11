import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createExpensesTable } from "../models/expenseModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createExpensesTable();
  await seedAdmin();
}
