import { Router } from "express";
import { getPlant, listPlants } from "../controllers/plantsController.js";

const router = Router();

router.get("/", listPlants);
router.get("/:id", getPlant);

export default router;
