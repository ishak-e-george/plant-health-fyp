import { getDashboardData, getDiagnoses } from "../repositories/dashboardRepository.js";

export function getDashboard(_req, res) {
  res.json(getDashboardData());
}

export function getLatestDiagnoses(_req, res) {
  res.json(getDiagnoses());
}
