import { Router } from "express";
import {
  createPlantRecord,
  deletePlantRecord,
  getPlant,
  listPlants,
  updatePlantRecord
} from "../controllers/plantsController.js";

const router = Router();

router.get("/", listPlants);
router.post("/", createPlantRecord);
router.get("/:id", getPlant);
router.put("/:id", updatePlantRecord);
router.delete("/:id", deletePlantRecord);

export default router;
