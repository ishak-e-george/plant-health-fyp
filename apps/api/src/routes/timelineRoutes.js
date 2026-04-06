import { Router } from "express";
import { getPlantTimeline } from "../controllers/timelineController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/plants/:id/timeline", asyncHandler(getPlantTimeline));

export default router;
