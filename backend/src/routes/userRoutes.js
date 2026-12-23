import { Router } from "express";
import { getUsers, changeRole, deleteUser } from "../controllers/userController.js";

const router = Router();

router.get("/", getUsers);
router.patch("/:id/role", changeRole);
router.delete("/:id", deleteUser);

export default router;
