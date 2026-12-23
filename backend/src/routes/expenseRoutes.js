import { Router } from "express";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  uploadReceipt,
  deleteReceipt,
  downloadReceipt,
} from "../controllers/expenseController.js";

import { uploadReceipt as receiptUpload } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getExpenses);
router.get("/:id", getExpenseById);
router.post("/", createExpense);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

router.put(
  "/:id/receipt",
  receiptUpload,
  checkFileSignature,
  uploadReceipt,
);
router.delete("/:id/receipt", deleteReceipt);
router.get("/:id/receipt", downloadReceipt);

export default router;
