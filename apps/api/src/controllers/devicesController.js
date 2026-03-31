import {
  createDevice,
  deleteDevice,
  getDeviceById,
  listDevices as listDevicesFromDb,
  updateDevice
} from "../repositories/devicesRepository.js";

function normalizeDevicePayload(body) {
  return {
    userId: body.userId,
    zoneId: body.zoneId,
    plantId: body.plantId,
    name: body.name ?? body.deviceName,
    espIdentifier: body.espIdentifier,
    type: body.type ?? body.deviceType
  };
}

export async function listDevices(_req, res) {
  const devices = await listDevicesFromDb();
  res.json(devices);
}

export async function getDevice(req, res) {
  const device = await getDeviceById(req.params.id);

  if (!device) {
    res.status(404).json({ message: "Device not found" });
    return;
  }

  res.json(device);
}

export async function createDeviceRecord(req, res) {
  const payload = normalizeDevicePayload(req.body);

  if (!payload.name || !payload.espIdentifier || !payload.type) {
    res.status(400).json({
      message: "Device name, espIdentifier, and type are required"
    });
    return;
  }

  const device = await createDevice(payload);
  res.status(201).json(device);
}

export async function updateDeviceRecord(req, res) {
  const existingDevice = await getDeviceById(req.params.id);

  if (!existingDevice) {
    res.status(404).json({ message: "Device not found" });
    return;
  }

  const payload = normalizeDevicePayload({ ...existingDevice, ...req.body });

  if (!payload.name || !payload.espIdentifier || !payload.type) {
    res.status(400).json({
      message: "Device name, espIdentifier, and type are required"
    });
    return;
  }

  const device = await updateDevice(req.params.id, payload);
  res.json(device);
}

export async function deleteDeviceRecord(req, res) {
  const deleted = await deleteDevice(req.params.id);

  if (!deleted) {
    res.status(404).json({ message: "Device not found" });
    return;
  }

  res.status(204).send();
}
