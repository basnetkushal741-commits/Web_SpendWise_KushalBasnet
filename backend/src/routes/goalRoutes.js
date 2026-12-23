import { Router } from "express";
import {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  contributeToGoal,
  deleteGoal,
} from "../controllers/goalController.js";

const router = Router();

router.get("/", getGoals);
router.get("/:id", getGoalById);
router.post("/", createGoal);
router.put("/:id", updateGoal);
router.post("/:id/contribute", contributeToGoal);
router.delete("/:id", deleteGoal);

export default router;
