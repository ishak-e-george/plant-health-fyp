import { Router } from "express";
import {
  getFarmView,
  getSensorView,
  listSensors
} from "../controllers/monitoringController.js";

const router = Router();

router.get("/sensors", listSensors);
router.get("/farm-view", getFarmView);
router.get("/sensor-view", getSensorView);

export default router;
