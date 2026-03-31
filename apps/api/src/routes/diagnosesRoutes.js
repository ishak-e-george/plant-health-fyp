import { Router } from "express";
import {
  getDiagnosisHistory,
  getLatestDiagnosis,
  runSensorDiagnosis
} from "../controllers/diagnosesController.js";

const router = Router();

router.post("/diagnoses/sensor", runSensorDiagnosis);
router.get("/plants/:id/diagnoses/latest", getLatestDiagnosis);
router.get("/plants/:id/diagnoses/history", getDiagnosisHistory);

export default router;
