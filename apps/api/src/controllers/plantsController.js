import {
  createPlant,
  deletePlant,
  getPlantById,
  listPlants as listPlantsFromDb,
  updatePlant
} from "../repositories/plantsRepository.js";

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
