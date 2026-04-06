import { getPlantById } from "../repositories/plantsRepository.js";
import {
  createSensorReading,
  getLatestPlantReading,
  listPlantReadings
} from "../repositories/readingsRepository.js";
import { logTimelineEvent } from "../services/plantHistoryService.js";
import {
  badRequest,
  notFound,
  optionalNumber,
  optionalString,
  optionalUuid,
  requireNonEmptyString,
  requireUuid
} from "../utils/http.js";

function normalizeReadingPayload(body) {
  return {
    espIdentifier: requireNonEmptyString(
      body.espIdentifier ?? body.deviceIdentifier ?? body.deviceId,
      "espIdentifier"
    ),
    plantId: optionalUuid(body.plantId, "plantId"),
    zoneId: optionalUuid(body.zoneId, "zoneId"),
    timestamp: optionalString(body.timestamp, "timestamp") ?? new Date().toISOString(),
    moisture: optionalNumber(body.moisture, "moisture"),
    temperature: optionalNumber(body.temperature, "temperature"),
    humidity: optionalNumber(body.humidity, "humidity"),
    ph: optionalNumber(body.ph, "ph"),
    ec: optionalNumber(body.ec, "ec"),
    nitrogen: optionalNumber(body.nitrogen, "nitrogen"),
    phosphorus: optionalNumber(body.phosphorus, "phosphorus"),
    potassium: optionalNumber(body.potassium, "potassium")
  };
}

export async function ingestReading(req, res) {
  const payload = normalizeReadingPayload(req.body);

  if (Number.isNaN(Date.parse(payload.timestamp))) {
    throw badRequest("timestamp must be a valid ISO date string.", { field: "timestamp" });
  }

  const reading = await createSensorReading(payload);

  if (!reading) {
    throw notFound("Device not found for the provided espIdentifier.");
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
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const readings = await listPlantReadings(plantId);
  res.json(readings);
}

export async function getLatestReadingForPlant(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const reading = await getLatestPlantReading(plantId);

  if (!reading) {
    throw notFound("No readings found for this plant.");
  }

  res.json(reading);
}
