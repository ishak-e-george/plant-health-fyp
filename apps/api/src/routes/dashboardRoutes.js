import { Router } from "express";
import {
  getDashboard,
  getLatestDiagnoses
} from "../controllers/dashboardController.js";

const router = Router();

router.get("/dashboard", getDashboard);
router.get("/diagnoses", getLatestDiagnoses);

export default router;
