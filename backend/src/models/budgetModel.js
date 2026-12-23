import pool from "../config/db.js";

export async function createBudgetsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS budgets (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
category VARCHAR(30) NOT NULL,
month CHAR(7) NOT NULL,
amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
UNIQUE (user_id, category, month)
)
`);
}

// spent = what the owner already spent in that category during that month
const SELECT_BUDGET = `
SELECT b.id, b.user_id, b.category, b.month, b.amount::float8 AS amount,
COALESCE((
SELECT SUM(e.amount) FROM expenses e
WHERE e.user_id = b.user_id AND e.category = b.category
AND to_char(e.expense_date, 'YYYY-MM') = b.month
), 0)::float8 AS spent,
b.created_at, u.name AS user_name
FROM budgets b
JOIN users u ON u.id = b.user_id
`;

export async function findAll({ userId, month } = {}) {
  const conditions = [];
  const values = [];
  if (userId) {
    values.push(userId);
    conditions.push(`b.user_id = $${values.length}`);
  }
  if (month) {
    values.push(month);
    conditions.push(`b.month = $${values.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `${SELECT_BUDGET} ${where} ORDER BY b.month DESC, b.category`,
    values,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT_BUDGET} WHERE b.id = $1`, [id]);
  return result.rows[0];
}

export async function create({ userId, category, month, amount }) {
  const result = await pool.query(
    `INSERT INTO budgets (user_id, category, month, amount)
VALUES ($1, $2, $3, $4) RETURNING id`,
    [userId, category, month, amount],
  );
  return findById(result.rows[0].id);
}

export async function update(id, { category, month, amount }) {
  const result = await pool.query(
    `UPDATE budgets SET category = $1, month = $2, amount = $3
WHERE id = $4 RETURNING id`,
    [category, month, amount, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function remove(id) {
  const budget = await findById(id);
  if (!budget) return undefined;
  await pool.query("DELETE FROM budgets WHERE id = $1", [id]);
  return budget;
}
