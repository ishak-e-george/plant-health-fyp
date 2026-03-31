import { getDashboardData, getDiagnoses } from "../repositories/dashboardRepository.js";

export async function getDashboard(_req, res) {
  res.json(await getDashboardData());
}

export async function getLatestDiagnoses(_req, res) {
  res.json(await getDiagnoses());
}
