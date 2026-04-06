import { Router } from "express";
import {
  getDiagnosisHistory,
  getLatestFusedDiagnosis,
  getLatestImageDiagnosis,
  getLatestDiagnosis,
  runFusionDiagnosis,
  runImageDiagnosis,
  runSensorDiagnosis
} from "../controllers/diagnosesController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.post("/diagnoses/sensor", asyncHandler(runSensorDiagnosis));
router.post("/diagnoses/image", asyncHandler(runImageDiagnosis));
router.post("/diagnoses/fuse", asyncHandler(runFusionDiagnosis));
router.get("/plants/:id/diagnoses/latest", asyncHandler(getLatestDiagnosis));
router.get("/plants/:id/diagnoses/history", asyncHandler(getDiagnosisHistory));
router.get("/plants/:id/image-diagnoses/latest", asyncHandler(getLatestImageDiagnosis));
router.get("/plants/:id/fused-diagnoses/latest", asyncHandler(getLatestFusedDiagnosis));

export default router;
