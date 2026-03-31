import { Router } from "express";
import { getPlantTimeline } from "../controllers/timelineController.js";

const router = Router();

router.get("/plants/:id/timeline", getPlantTimeline);

export default router;
