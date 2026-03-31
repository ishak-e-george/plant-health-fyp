import { plantDetails, plants } from "../data/mockData.js";

export function getPlants() {
  return plants;
}

export function getPlantById(id) {
  return plantDetails[id] ?? null;
}
