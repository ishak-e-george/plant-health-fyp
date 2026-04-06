import {
  createDevice,
  deleteDevice,
  getDeviceById,
  listDevices as listDevicesFromDb,
  updateDevice
} from "../repositories/devicesRepository.js";
import {
  notFound,
  optionalString,
  optionalUuid,
  requireNonEmptyString,
  requireUuid
} from "../utils/http.js";

function normalizeDevicePayload(body) {
  return {
    userId: optionalUuid(body.userId, "userId"),
    zoneId: optionalUuid(body.zoneId, "zoneId"),
    plantId: optionalUuid(body.plantId, "plantId"),
    name: requireNonEmptyString(body.name ?? body.deviceName, "Device name"),
    espIdentifier: requireNonEmptyString(body.espIdentifier, "espIdentifier"),
    type: requireNonEmptyString(body.type ?? body.deviceType, "Device type"),
    notes: optionalString(body.notes, "notes")
  };
}

export async function listDevices(_req, res) {
  const devices = await listDevicesFromDb();
  res.json(devices);
}

export async function getDevice(req, res) {
  const device = await getDeviceById(requireUuid(req.params.id, "device id"));

  if (!device) {
    throw notFound("Device not found.");
  }

  res.json(device);
}

export async function createDeviceRecord(req, res) {
  const payload = normalizeDevicePayload(req.body);

  const device = await createDevice(payload);
  res.status(201).json(device);
}

export async function updateDeviceRecord(req, res) {
  const deviceId = requireUuid(req.params.id, "device id");
  const existingDevice = await getDeviceById(deviceId);

  if (!existingDevice) {
    throw notFound("Device not found.");
  }

  const payload = normalizeDevicePayload({ ...existingDevice, ...req.body });

  const device = await updateDevice(deviceId, payload);
  res.json(device);
}

export async function deleteDeviceRecord(req, res) {
  const deleted = await deleteDevice(requireUuid(req.params.id, "device id"));

  if (!deleted) {
    throw notFound("Device not found.");
  }

  res.status(204).send();
}
