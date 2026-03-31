import { getPlantById } from "../repositories/plantsRepository.js";
import {
  createSensorReading,
  getLatestPlantReading,
  listPlantReadings
} from "../repositories/readingsRepository.js";
import { logTimelineEvent } from "../services/plantHistoryService.js";

function normalizeReadingPayload(body) {
  return {
    espIdentifier: body.espIdentifier ?? body.deviceIdentifier ?? body.deviceId,
    plantId: body.plantId,
    zoneId: body.zoneId,
    timestamp: body.timestamp ?? new Date().toISOString(),
    moisture: body.moisture,
    temperature: body.temperature,
    humidity: body.humidity,
    ph: body.ph,
    ec: body.ec,
    nitrogen: body.nitrogen,
    phosphorus: body.phosphorus,
    potassium: body.potassium
  };
}

export async function ingestReading(req, res) {
  const payload = normalizeReadingPayload(req.body);

  if (!payload.espIdentifier) {
    res.status(400).json({ message: "espIdentifier is required" });
    return;
  }

  const reading = await createSensorReading(payload);

  if (!reading) {
    res.status(404).json({ message: "Device not found for the provided espIdentifier" });
    return;
  }

  await logTimelineEvent(reading.plantId, "sensor_reading_ingested", {
    deviceId: reading.deviceId,
    moisture: reading.moisture,
    temperature: reading.temperature,
    humidity: reading.humidity,
    readingTime: reading.readingTime
  });

  res.status(201).json({
    message: "Reading stored successfully",
    reading
  });
}

export async function getPlantReadings(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const readings = await listPlantReadings(req.params.id);
  res.json(readings);
}

export async function getLatestReadingForPlant(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const reading = await getLatestPlantReading(req.params.id);

  if (!reading) {
    res.status(404).json({ message: "No readings found for this plant" });
    return;
  }

  res.json(reading);
}
