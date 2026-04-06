import { Router } from "express";
import {
  getDashboard,
  getLatestDiagnoses
} from "../controllers/dashboardController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/dashboard", asyncHandler(getDashboard));
router.get("/diagnoses", asyncHandler(getLatestDiagnoses));

export default router;
