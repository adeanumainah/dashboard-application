import express from "express";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  permissionMiddleware("user_management"),
  getUsers,
);

router.post(
  "/",
  authMiddleware,
  permissionMiddleware("user_management"),
  createUser,
);
router.put(
  "/:id",
  authMiddleware,
  permissionMiddleware("user_management"),
  updateUser,
);

router.delete(
  "/:id",
  authMiddleware,
  permissionMiddleware("user_management"),
  deleteUser,
);

export default router;
