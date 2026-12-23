import pool from "../config/db.js";

export async function createResourcesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS resources (
      id SERIAL PRIMARY KEY,
      title VARCHAR(120) NOT NULL,
      summary VARCHAR(400) NOT NULL,
      category VARCHAR(40) NOT NULL,
      file_path TEXT,
      file_name VARCHAR(180),
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedResources() {
  const count = await pool.query("SELECT COUNT(*)::int AS total FROM resources");
  if (count.rows[0].total > 0) return;

  await pool.query(
    `INSERT INTO resources (title, summary, category)
     VALUES ($1, $2, $3), ($4, $5, $6), ($7, $8, $9)`,
    [
      "50/30/20 Monthly Budgeting Sheet",
      "A practical starter split for students and first-time earners in Nepal covering essentials, lifestyle, and savings.",
      "Budgeting",
      "Emergency Fund Checklist",
      "Step-by-step guide to building a three-month safety cushion using realistic weekly deposits.",
      "Saving",
      "Monthly Expense Review Routine",
      "A 15-minute end-of-month checklist to spot recurring leaks and reset next month's category caps.",
      "Templates",
    ],
  );
}

const SELECT_RESOURCE = `
  SELECT r.id, r.title, r.summary, r.category,
    (r.file_path IS NOT NULL) AS has_file,
    r.file_name, r.created_by, r.created_at,
    u.name AS author_name
  FROM resources r
  LEFT JOIN users u ON u.id = r.created_by
`;

export async function findAll({ category, search } = {}) {
  const conditions = [];
  const values = [];
  if (typeof category === "string" && category.trim()) {
    values.push(category.trim().toLowerCase());
    conditions.push(`LOWER(r.category) = $${values.length}`);
  }
  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(r.title) LIKE $${values.length} OR LOWER(r.summary) LIKE $${values.length})`,
    );
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `${SELECT_RESOURCE} ${where} ORDER BY r.id DESC`,
    values,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(`${SELECT_RESOURCE} WHERE r.id = $1`, [id]);
  return result.rows[0];
}

export async function findRawById(id) {
  const result = await pool.query("SELECT * FROM resources WHERE id = $1", [id]);
  return result.rows[0];
}

export async function create({ title, summary, category, createdBy }) {
  const result = await pool.query(
    `INSERT INTO resources (title, summary, category, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [title, summary, category, createdBy],
  );
  return findById(result.rows[0].id);
}

export async function update(id, { title, summary, category }) {
  const result = await pool.query(
    `UPDATE resources
     SET title = $1, summary = $2, category = $3
     WHERE id = $4
     RETURNING id`,
    [title, summary, category, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function setFile(id, filePath, fileName) {
  const result = await pool.query(
    `UPDATE resources
     SET file_path = $1, file_name = $2
     WHERE id = $3
     RETURNING id`,
    [filePath, fileName, id],
  );
  if (!result.rows[0]) return undefined;
  return findById(id);
}

export async function remove(id) {
  const raw = await findRawById(id);
  if (!raw) return undefined;
  const publicResource = await findById(id);
  await pool.query("DELETE FROM resources WHERE id = $1", [id]);
  return { resource: publicResource, file_path: raw.file_path };
}
