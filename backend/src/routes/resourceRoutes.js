import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  uploadResourceFile,
  deleteResourceFile,
  downloadResourceFile,
} from "../controllers/resourceController.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadDocument } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

// every signed-in user can browse and open guides
router.get("/", listResources);
router.get("/:id", getResourceById);
router.get("/:id/file", downloadResourceFile);

// only admins manage guides and upload PDF files
router.post("/", authorize("admin"), createResource);
router.put("/:id", authorize("admin"), updateResource);
router.delete("/:id", authorize("admin"), deleteResource);
router.put(
  "/:id/file",
  authorize("admin"),
  uploadDocument,
  checkFileSignature,
  uploadResourceFile,
);
router.delete("/:id/file", authorize("admin"), deleteResourceFile);

export default router;
