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

const router = Router();

router.post("/diagnoses/sensor", runSensorDiagnosis);
router.post("/diagnoses/image", runImageDiagnosis);
router.post("/diagnoses/fuse", runFusionDiagnosis);
router.get("/plants/:id/diagnoses/latest", getLatestDiagnosis);
router.get("/plants/:id/diagnoses/history", getDiagnosisHistory);
router.get("/plants/:id/image-diagnoses/latest", getLatestImageDiagnosis);
router.get("/plants/:id/fused-diagnoses/latest", getLatestFusedDiagnosis);

export default router;
