import { getPlantById } from "../repositories/plantsRepository.js";
import { listAlertsByPlantId, markAlertAsRead } from "../repositories/alertsRepository.js";
import { notFound, requireUuid } from "../utils/http.js";

export async function getPlantAlerts(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const alerts = await listAlertsByPlantId(plantId);
  res.json(alerts);
}

export async function readAlert(req, res) {
  const alert = await markAlertAsRead(requireUuid(req.params.id, "alert id"));

  if (!alert) {
    throw notFound("Alert not found.");
  }

  res.json(alert);
}
