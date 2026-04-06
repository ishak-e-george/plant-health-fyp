import { Router } from "express";
import {
  getLatestReadingForPlant,
  getPlantReadings,
  ingestReading
} from "../controllers/readingsController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.post("/devices/ingest", asyncHandler(ingestReading));
router.get("/plants/:id/readings", asyncHandler(getPlantReadings));
router.get("/plants/:id/latest-reading", asyncHandler(getLatestReadingForPlant));

export default router;
