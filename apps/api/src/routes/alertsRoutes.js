import { Router } from "express";
import { getPlantAlerts, readAlert } from "../controllers/alertsController.js";

const router = Router();

router.get("/plants/:id/alerts", getPlantAlerts);
router.patch("/alerts/:id/read", readAlert);

export default router;
