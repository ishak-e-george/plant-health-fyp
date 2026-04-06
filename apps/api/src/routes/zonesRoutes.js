import { Router } from "express";
import {
  createZoneRecord,
  deleteZoneRecord,
  getZone,
  listZones,
  updateZoneRecord
} from "../controllers/zonesController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/", asyncHandler(listZones));
router.post("/", asyncHandler(createZoneRecord));
router.get("/:id", asyncHandler(getZone));
router.put("/:id", asyncHandler(updateZoneRecord));
router.delete("/:id", asyncHandler(deleteZoneRecord));

export default router;
