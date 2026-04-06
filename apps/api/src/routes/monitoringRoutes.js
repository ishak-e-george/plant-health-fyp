import { Router } from "express";
import {
  getFarmView,
  getSensorView,
  listSensors
} from "../controllers/monitoringController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/sensors", asyncHandler(listSensors));
router.get("/farm-view", asyncHandler(getFarmView));
router.get("/sensor-view", asyncHandler(getSensorView));

export default router;
