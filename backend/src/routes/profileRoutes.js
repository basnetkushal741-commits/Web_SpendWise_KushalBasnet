import { Router } from "express";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import {
  getProfile,
  updateProfile,
  changePassword,
  updateAvatar,
  deleteAvatar,
  deleteAccount,
} from "../controllers/profileController.js";

const router = Router();

router.get("/", getProfile);
router.put("/", updateProfile);
router.put("/password", changePassword);
router.put("/avatar", uploadAvatar, checkFileSignature, updateAvatar);
router.delete("/avatar", deleteAvatar);
router.delete("/", deleteAccount);

export default router;
