import pool from "../config/db.js";

const DEFAULT_CATEGORIES = [
  ["Food", "#22A55B"],
  ["Transport", "#F28C38"],
  ["Bills", "#8B5CF6"],
  ["Education", "#3B6FE0"],
  ["Shopping", "#14B8A6"],
  ["Health", "#EAB308"],
  ["Entertainment", "#E5484D"],
  ["Other", "#E84393"],
];

export async function createCategoriesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS categories (
id SERIAL PRIMARY KEY,
name VARCHAR(30) NOT NULL,
color VARCHAR(7) NOT NULL DEFAULT '#E2E8F0',
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS categories_name_key ON categories (LOWER(name))",
  );
  // the first time only: fill the table with the starter categories
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM categories");
  if (rows[0].n === 0) {
    for (const [name, color] of DEFAULT_CATEGORIES) {
      await pool.query(
        "INSERT INTO categories (name, color) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [name, color],
      );
    }
  }
}

// how many expenses and budgets use each category
const SELECT_CATEGORY = `
SELECT c.id, c.name, c.color, c.created_at,
(SELECT COUNT(*)::int FROM expenses e WHERE e.category = c.name) AS expense_count,
(SELECT COUNT(*)::int FROM budgets b WHERE b.category = c.name) AS budget_count
FROM categories c
`;

export async function findAll() {
  const result = await pool.query(`${SELECT_CATEGORY} ORDER BY c.name`);
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT_CATEGORY} WHERE c.id = $1`, [id]);
  return result.rows[0];
}

export async function findByName(name) {
  const result = await pool.query(
    `${SELECT_CATEGORY} WHERE LOWER(c.name) = LOWER($1)`,
    [name],
  );
  return result.rows[0];
}

export async function create(name, color) {
  const result = await pool.query(
    "INSERT INTO categories (name, color) VALUES ($1, $2) RETURNING id",
    [name, color],
  );
  return findById(result.rows[0].id);
}

// renaming also renames the category on old expenses and budgets
export async function update(id, name, color) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const old = await client.query("SELECT name FROM categories WHERE id = $1", [id]);
    if (!old.rows[0]) {
      await client.query("ROLLBACK");
      return undefined;
    }
    await client.query("UPDATE categories SET name = $1, color = $2 WHERE id = $3", [
      name,
      color,
      id,
    ]);
    if (old.rows[0].name !== name) {
      await client.query("UPDATE expenses SET category = $1 WHERE category = $2", [
        name,
        old.rows[0].name,
      ]);
      await client.query("UPDATE budgets SET category = $1 WHERE category = $2", [
        name,
        old.rows[0].name,
      ]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return findById(id);
}

export async function remove(id) {
  const category = await findById(id);
  if (!category) return undefined;
  await pool.query("DELETE FROM categories WHERE id = $1", [id]);
  return category;
}
