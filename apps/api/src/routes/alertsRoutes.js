import { Router } from "express";
import { getPlantAlerts, readAlert } from "../controllers/alertsController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/plants/:id/alerts", asyncHandler(getPlantAlerts));
router.patch("/alerts/:id/read", asyncHandler(readAlert));

export default router;
