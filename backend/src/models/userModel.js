import pool from "../config/db.js";
export async function createUsersTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role VARCHAR(20) NOT NULL DEFAULT 'user'
CHECK (role IN ('admin', 'user')),
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // added in Sprint 5, safe to run on a database that already has users
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT",
  );
}

const PUBLIC_COLUMNS = "id, name, email, role, avatar_path, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(name, email, passwordHash, avatarPath = null) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, avatar_path)
VALUES ($1, $2, $3, $4)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, avatarPath],
  );
  return result.rows[0];
}

export async function upsertAdmin(name, email, passwordHash) {
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
VALUES ($1, $2, $3, 'admin')
ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
    [name, email, passwordHash],
  );
}

export async function findAllWithStats() {
  const result = await pool.query(`
SELECT u.id, u.name, u.email, u.role, u.avatar_path, u.created_at,
COUNT(e.id)::int AS expense_count,
COALESCE(SUM(e.amount), 0)::float8 AS total_spent
FROM users u
LEFT JOIN expenses e ON e.user_id = u.id
GROUP BY u.id
ORDER BY u.id
`);
  return result.rows;
}

export async function updateRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [role, id],
  );
  return result.rows[0];
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id],
  );
  return result.rows[0];
}

export async function updateName(id, name) {
  const result = await pool.query(
    `UPDATE users SET name = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [name, id],
  );
  return result.rows[0];
}

export async function findWithPassword(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}

export async function updatePassword(id, passwordHash) {
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
    passwordHash,
    id,
  ]);
}

// returns the files that belonged to the user so the caller can delete them,
// the user's expenses and budgets are removed by ON DELETE CASCADE
export async function removeUser(id) {
  const files = await pool.query(
    `SELECT u.avatar_path AS avatar,
COALESCE(ARRAY_AGG(e.receipt_path) FILTER (WHERE e.receipt_path IS NOT NULL), '{}') AS receipts
FROM users u
LEFT JOIN expenses e ON e.user_id = u.id
WHERE u.id = $1
GROUP BY u.id`,
    [id],
  );
  if (!files.rows[0]) return undefined;
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
  const { avatar, receipts } = files.rows[0];
  return [avatar, ...receipts].filter(Boolean);
}
