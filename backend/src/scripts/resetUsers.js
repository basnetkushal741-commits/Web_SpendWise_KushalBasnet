import fs from "node:fs/promises";
import path from "node:path";
import pool from "../config/db.js";
import { UPLOAD_ROOT } from "../config/paths.js";

// deletes every user, their expenses and budgets (linked to users)
// and every uploaded avatar and receipt file
await pool.query("TRUNCATE TABLE users RESTART IDENTITY CASCADE");
for (const folder of ["avatars", "receipts"]) {
  const directory = path.join(UPLOAD_ROOT, folder);
  const names = await fs.readdir(directory).catch(() => []);
  await Promise.all(names.map((name) => fs.unlink(path.join(directory, name))));
}
console.log("All users, expenses, budgets and uploads deleted.");
console.log("Restart the server to create the admin again.");
await pool.end();
