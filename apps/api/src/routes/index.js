import { Router } from "express";
import dashboardRoutes from "./dashboardRoutes.js";
import healthRoutes from "./healthRoutes.js";
import monitoringRoutes from "./monitoringRoutes.js";
import plantsRoutes from "./plantsRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/", dashboardRoutes);
router.use("/", monitoringRoutes);
router.use("/plants", plantsRoutes);

export default router;
