import { Router } from "express";
import {
  getDiagnosisHistory,
  getLatestImageDiagnosis,
  getLatestDiagnosis,
  runImageDiagnosis,
  runSensorDiagnosis
} from "../controllers/diagnosesController.js";

const router = Router();

router.post("/diagnoses/sensor", runSensorDiagnosis);
router.post("/diagnoses/image", runImageDiagnosis);
router.get("/plants/:id/diagnoses/latest", getLatestDiagnosis);
router.get("/plants/:id/diagnoses/history", getDiagnosisHistory);
router.get("/plants/:id/image-diagnoses/latest", getLatestImageDiagnosis);

export default router;
