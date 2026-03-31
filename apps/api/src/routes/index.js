import { Router } from "express";
import dashboardRoutes from "./dashboardRoutes.js";
import diagnosesRoutes from "./diagnosesRoutes.js";
import devicesRoutes from "./devicesRoutes.js";
import healthRoutes from "./healthRoutes.js";
import monitoringRoutes from "./monitoringRoutes.js";
import plantsRoutes from "./plantsRoutes.js";
import readingsRoutes from "./readingsRoutes.js";
import zonesRoutes from "./zonesRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/", dashboardRoutes);
router.use("/", diagnosesRoutes);
router.use("/", monitoringRoutes);
router.use("/", readingsRoutes);
router.use("/plants", plantsRoutes);
router.use("/zones", zonesRoutes);
router.use("/devices", devicesRoutes);

export default router;
