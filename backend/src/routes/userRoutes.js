import { Router } from "express";
import { getUsers, changeRole } from "../controllers/userController.js";

const router = Router();

router.get("/", getUsers);
router.patch("/:id/role", changeRole);

export default router;
