import pool from "../config/db.js";

export async function createGoalsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS goals (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(100) NOT NULL,
      target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
      saved_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (saved_amount >= 0),
      deadline DATE,
      note VARCHAR(255) NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    "CREATE INDEX IF NOT EXISTS goals_user_id_idx ON goals (user_id)",
  );
}

const SELECT_GOAL = `
  SELECT g.id, g.user_id, g.title,
    g.target_amount::float8 AS target_amount,
    g.saved_amount::float8 AS saved_amount,
    CASE WHEN g.deadline IS NOT NULL
      THEN to_char(g.deadline, 'YYYY-MM-DD')
      ELSE NULL
    END AS deadline,
    g.note, g.created_at, u.name AS user_name
  FROM goals g
  JOIN users u ON u.id = g.user_id
`;

function decorate(row) {
  const remaining = Math.max(
    0,
    Math.round((row.target_amount - row.saved_amount) * 100) / 100,
  );
  const percent =
    row.target_amount > 0
      ? Math.min(100, Math.round((row.saved_amount / row.target_amount) * 100))
      : 0;
  return { ...row, remaining, percent, completed: row.saved_amount >= row.target_amount };
}

export async function findAll({ userId } = {}) {
  const values = [];
  const where = userId ? "WHERE g.user_id = $1" : "";
  if (userId) values.push(userId);
  const result = await pool.query(
    `${SELECT_GOAL} ${where} ORDER BY (g.saved_amount >= g.target_amount) ASC, g.deadline ASC NULLS LAST, g.id DESC`,
    values,
  );
  return result.rows.map(decorate);
}

export async function findById(id) {
  const result = await pool.query(`${SELECT_GOAL} WHERE g.id = $1`, [id]);
  return result.rows[0] ? decorate(result.rows[0]) : undefined;
}

export async function create({
  userId,
  title,
  targetAmount,
  savedAmount = 0,
  deadline = null,
  note = "",
}) {
  const result = await pool.query(
    `INSERT INTO goals (user_id, title, target_amount, saved_amount, deadline, note)
     VALUES ($1, $2, $3, $4, $5::date, $6)
     RETURNING id`,
    [userId, title, targetAmount, savedAmount, deadline, note],
  );
  return findById(result.rows[0].id);
}

export async function update(
  id,
  { title, targetAmount, savedAmount, deadline = null, note = "" },
) {
  const result = await pool.query(
    `UPDATE goals
     SET title = $1, target_amount = $2, saved_amount = $3,
         deadline = $4::date, note = $5
     WHERE id = $6
     RETURNING id`,
    [title, targetAmount, savedAmount, deadline, note, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function contribute(id, amount) {
  const result = await pool.query(
    `UPDATE goals
     SET saved_amount = saved_amount + $1
     WHERE id = $2
     RETURNING id`,
    [amount, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function remove(id) {
  const goal = await findById(id);
  if (!goal) return undefined;
  await pool.query("DELETE FROM goals WHERE id = $1", [id]);
  return goal;
}
