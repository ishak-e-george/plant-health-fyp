import { Router } from "express";
import {
  createPlantRecord,
  deletePlantRecord,
  getPlant,
  getPlantExplanation,
  getPlantImages,
  listPlants,
  uploadPlantImage,
  updatePlantRecord
} from "../controllers/plantsController.js";
import { plantImageUpload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", listPlants);
router.post("/", createPlantRecord);
router.get("/:id", getPlant);
router.get("/:id/explanation", getPlantExplanation);
router.get("/:id/images", getPlantImages);
router.post("/:id/images", plantImageUpload.single("image"), uploadPlantImage);
router.put("/:id", updatePlantRecord);
router.delete("/:id", deletePlantRecord);

export default router;
