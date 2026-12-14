import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { initDb } from "./src/config/initDb.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { protect, authorize } from "./src/middleware/authMiddleware.js";
import expenseRoutes from "./src/routes/expenseRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";

const app = express();
const PORT = 8000;

// allow the React app to call this API and send the login cookie
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("SpendWise backend says hello");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is healthy" });
});

app.get("/api/about", (req, res) => {
  res.json({ project: "SpendWise", version: "v1.2.0" });
});

app.use("/api/auth", authRoutes);
// logged-in users only (each user sees their own expenses)
app.use("/api/expenses", protect, expenseRoutes);
// admins only
app.use("/api/users", protect, authorize("admin"), userRoutes);

// these two must stay after all routes
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message);
    process.exit(1);
  }
}
start();
