import pool from "../config/db.js";

// deletes every user AND their expenses (expenses are linked to users)
await pool.query("TRUNCATE TABLE users RESTART IDENTITY CASCADE");
console.log("All users and expenses deleted. Restart the server to create the admin again.");
await pool.end();
