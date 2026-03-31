import { Router } from "express";
import {
  getLatestReadingForPlant,
  getPlantReadings,
  ingestReading
} from "../controllers/readingsController.js";

const router = Router();

router.post("/devices/ingest", ingestReading);
router.get("/plants/:id/readings", getPlantReadings);
router.get("/plants/:id/latest-reading", getLatestReadingForPlant);

export default router;
