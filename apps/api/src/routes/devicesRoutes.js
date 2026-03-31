import { Router } from "express";
import {
  createDeviceRecord,
  deleteDeviceRecord,
  getDevice,
  listDevices,
  updateDeviceRecord
} from "../controllers/devicesController.js";

const router = Router();

router.get("/", listDevices);
router.post("/", createDeviceRecord);
router.get("/:id", getDevice);
router.put("/:id", updateDeviceRecord);
router.delete("/:id", deleteDeviceRecord);

export default router;
