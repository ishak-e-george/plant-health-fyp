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

function normalizePlantPayload(body) {
  return {
    userId: body.userId,
    zoneId: body.zoneId,
    name: body.name ?? body.plantName,
    species: body.species,
    variety: body.variety,
    location: body.location,
    plantedAt: body.plantedAt,
    targetRanges: body.targetRanges ?? body.target_ranges_json ?? {}
  };
}

export async function listPlants(_req, res) {
  const plants = await listPlantsFromDb();
  res.json(plants);
}

export async function getPlant(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  res.json(plant);
}

export async function getPlantExplanation(req, res) {
  const snapshot = await getPlantMonitoringSnapshotById(req.params.id);

  if (!snapshot) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  res.json(buildPlantExplanation(snapshot));
}

export async function createPlantRecord(req, res) {
  const payload = normalizePlantPayload(req.body);

  if (!payload.name) {
    res.status(400).json({ message: "Plant name is required" });
    return;
  }

  const plant = await createPlant(payload);
  res.status(201).json(plant);
}

export async function updatePlantRecord(req, res) {
  const existingPlant = await getPlantById(req.params.id);

  if (!existingPlant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const payload = normalizePlantPayload({ ...existingPlant, ...req.body });

  if (!payload.name) {
    res.status(400).json({ message: "Plant name is required" });
    return;
  }

  const plant = await updatePlant(req.params.id, payload);
  res.json(plant);
}

export async function deletePlantRecord(req, res) {
  const deleted = await deletePlant(req.params.id);

  if (!deleted) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  res.status(204).send();
}

export async function uploadPlantImage(req, res) {
  const plant = await getPlantMonitoringSnapshotById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ message: "Image file is required" });
    return;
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
  const plant = await getPlantMonitoringSnapshotById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const images = await listPlantImages(req.params.id);
  res.json(images);
}
