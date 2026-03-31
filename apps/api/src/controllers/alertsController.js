import { getPlantById } from "../repositories/plantsRepository.js";
import { listAlertsByPlantId, markAlertAsRead } from "../repositories/alertsRepository.js";

export async function getPlantAlerts(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const alerts = await listAlertsByPlantId(req.params.id);
  res.json(alerts);
}

export async function readAlert(req, res) {
  const alert = await markAlertAsRead(req.params.id);

  if (!alert) {
    res.status(404).json({ message: "Alert not found" });
    return;
  }

  res.json(alert);
}
