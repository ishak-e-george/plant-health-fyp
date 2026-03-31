import { getPlantById, getPlants } from "../repositories/plantsRepository.js";

export function listPlants(_req, res) {
  res.json(getPlants());
}

export function getPlant(req, res) {
  const plant = getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  res.json(plant);
}
