import { Router } from "express";
import {
  createDeviceRecord,
  deleteDeviceRecord,
  getDevice,
  listDevices,
  updateDeviceRecord
} from "../controllers/devicesController.js";
import { asyncHandler } from "../utils/http.js";

const router = Router();

router.get("/", asyncHandler(listDevices));
router.post("/", asyncHandler(createDeviceRecord));
router.get("/:id", asyncHandler(getDevice));
router.put("/:id", asyncHandler(updateDeviceRecord));
router.delete("/:id", asyncHandler(deleteDeviceRecord));

export default router;
