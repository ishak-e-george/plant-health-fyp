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
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/", asyncHandler(listPlants));
router.post("/", asyncHandler(createPlantRecord));
router.get("/:id", asyncHandler(getPlant));
router.get("/:id/explanation", asyncHandler(getPlantExplanation));
router.get("/:id/images", asyncHandler(getPlantImages));
router.post("/:id/images", plantImageUpload.single("image"), asyncHandler(uploadPlantImage));
router.put("/:id", asyncHandler(updatePlantRecord));
router.delete("/:id", asyncHandler(deletePlantRecord));

export default router;
