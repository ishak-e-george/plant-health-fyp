import { Router } from "express";
import {
  createZoneRecord,
  deleteZoneRecord,
  getZone,
  listZones,
  updateZoneRecord
} from "../controllers/zonesController.js";

const router = Router();

router.get("/", listZones);
router.post("/", createZoneRecord);
router.get("/:id", getZone);
router.put("/:id", updateZoneRecord);
router.delete("/:id", deleteZoneRecord);

export default router;
