import pool from "../config/db.js";

const result = await pool.query(`
SELECT e.id, u.name AS owner, e.title, e.amount::float8 AS amount, e.category,
to_char(e.expense_date, 'YYYY-MM-DD') AS date
FROM expenses e JOIN users u ON u.id = e.user_id
ORDER BY e.id
`);
console.table(result.rows);
await pool.end();
