import express from "express";

import {
  getDashboardChart,
  getDashboardTable,
} from "../controllers/dashboardController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = express.Router();

router.get("/chart",
  authMiddleware,
  permissionMiddleware("dashboard_chart"),
  getDashboardChart
);

router.get("/table",
  authMiddleware,
  permissionMiddleware("dashboard_table"),
  getDashboardTable
);

export default router;
