import {
  createPlant,
  deletePlant,
  getPlantById,
  listPlants as listPlantsFromDb,
  updatePlant
} from "../repositories/plantsRepository.js";
import {
  createPlantImage,
  listPlantImages
} from "../repositories/plantImagesRepository.js";
import { getPlantMonitoringSnapshotById } from "../repositories/plantMonitoringRepository.js";
import { buildPlantExplanation } from "../services/explanationService.js";
import { logTimelineEvent } from "../services/plantHistoryService.js";
import {
  badRequest,
  notFound,
  optionalObject,
  optionalString,
  optionalUuid,
  requireNonEmptyString,
  requireUuid
} from "../utils/http.js";

function normalizePlantPayload(body) {
  return {
    userId: optionalUuid(body.userId, "userId"),
    zoneId: optionalUuid(body.zoneId, "zoneId"),
    name: requireNonEmptyString(body.name ?? body.plantName, "Plant name"),
    species: optionalString(body.species, "species"),
    variety: optionalString(body.variety, "variety"),
    location: optionalString(body.location, "location"),
    plantedAt: optionalString(body.plantedAt, "plantedAt"),
    targetRanges: optionalObject(body.targetRanges ?? body.target_ranges_json, "targetRanges", {})
  };
}

export async function listPlants(_req, res) {
  const plants = await listPlantsFromDb();
  res.json(plants);
}

export async function getPlant(req, res) {
  const plant = await getPlantById(requireUuid(req.params.id, "plant id"));

  if (!plant) {
    throw notFound("Plant not found.");
  }

  res.json(plant);
}

export async function getPlantExplanation(req, res) {
  const snapshot = await getPlantMonitoringSnapshotById(requireUuid(req.params.id, "plant id"));

  if (!snapshot) {
    throw notFound("Plant not found.");
  }

  res.json(buildPlantExplanation(snapshot));
}

export async function createPlantRecord(req, res) {
  const payload = normalizePlantPayload(req.body);

  const plant = await createPlant(payload);
  res.status(201).json(plant);
}

export async function updatePlantRecord(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const existingPlant = await getPlantById(plantId);

  if (!existingPlant) {
    throw notFound("Plant not found.");
  }

  const payload = normalizePlantPayload({ ...existingPlant, ...req.body });

  const plant = await updatePlant(plantId, payload);
  res.json(plant);
}

export async function deletePlantRecord(req, res) {
  const deleted = await deletePlant(requireUuid(req.params.id, "plant id"));

  if (!deleted) {
    throw notFound("Plant not found.");
  }

  res.status(204).send();
}

export async function uploadPlantImage(req, res) {
  const plant = await getPlantMonitoringSnapshotById(requireUuid(req.params.id, "plant id"));

  if (!plant) {
    throw notFound("Plant not found.");
  }

  if (!req.file) {
    throw badRequest("Image file is required.", { field: "image" });
  }

  const image = await createPlantImage({
    plantId: plant.id,
    zoneId: plant.zoneId,
    storagePath: `/uploads/${req.file.filename}`,
    sourceType: req.body.sourceType ?? "manual_upload",
    originalFilename: req.file.originalname,
    mimeType: req.file.mimetype
  });

  await logTimelineEvent(plant.id, "plant_image_uploaded", {
    imageId: image.id,
    imageUrl: image.imageUrl,
    sourceType: image.sourceType,
    originalFilename: image.originalFilename
  });

  res.status(201).json(image);
}

export async function getPlantImages(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantMonitoringSnapshotById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const images = await listPlantImages(plantId);
  res.json(images);
}
