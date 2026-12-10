import express from "express";
import { getComponents } from "../controllers/componentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  permissionMiddleware("component_library"),
  getComponents,
);

export default router;
