import pool from "../config/db.js";

export async function createExpensesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS expenses (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
title VARCHAR(100) NOT NULL,
amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
category VARCHAR(30) NOT NULL,
expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
note VARCHAR(255) NOT NULL DEFAULT '',
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // added in Sprint 5
  await pool.query(
    "ALTER TABLE expenses ADD COLUMN IF NOT EXISTS receipt_path TEXT",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS expenses_user_id_idx ON expenses (user_id)",
  );
}

// amount comes back as a number and the date as "YYYY-MM-DD" text,
// so no time zone surprises in the browser
const SELECT_EXPENSE = `
SELECT e.id, e.user_id, e.title, e.amount::float8 AS amount, e.category,
to_char(e.expense_date, 'YYYY-MM-DD') AS expense_date,
e.note, e.receipt_path, e.created_at, u.name AS user_name
FROM expenses e
JOIN users u ON u.id = e.user_id
`;

export async function findAll({ userId, category, search } = {}) {
  const conditions = [];
  const values = [];
  if (userId) {
    values.push(userId);
    conditions.push(`e.user_id = $${values.length}`);
  }
  if (typeof category === "string" && category.trim()) {
    values.push(category.trim().toLowerCase());
    conditions.push(`LOWER(e.category) = $${values.length}`);
  }
  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(`LOWER(e.title) LIKE $${values.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `${SELECT_EXPENSE} ${where} ORDER BY e.expense_date DESC, e.id DESC`,
    values,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT_EXPENSE} WHERE e.id = $1`, [id]);
  return result.rows[0];
}

export async function create({
  userId,
  title,
  amount,
  category,
  expenseDate,
  note,
}) {
  const result = await pool.query(
    `INSERT INTO expenses (user_id, title, amount, category, expense_date, note)
VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE), $6)
RETURNING id`,
    [userId, title, amount, category, expenseDate, note],
  );
  return findById(result.rows[0].id);
}

export async function update(
  id,
  { title, amount, category, expenseDate, note },
) {
  const result = await pool.query(
    `UPDATE expenses
SET title = $1, amount = $2, category = $3,
expense_date = COALESCE($4::date, expense_date), note = $5
WHERE id = $6
RETURNING id`,
    [title, amount, category, expenseDate, note, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function remove(id) {
  const expense = await findById(id);
  if (!expense) return undefined;
  await pool.query("DELETE FROM expenses WHERE id = $1", [id]);
  return expense;
}

export async function setReceipt(id, receiptPath) {
  await pool.query("UPDATE expenses SET receipt_path = $1 WHERE id = $2", [
    receiptPath,
    id,
  ]);
  return findById(id);
}
