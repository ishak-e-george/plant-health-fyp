import { getHealthStatus } from "../services/healthService.js";

export async function getHealth(_req, res) {
  const payload = await getHealthStatus();
  const statusCode = payload.status === "ok" ? 200 : 503;

  res.status(statusCode).json(payload);
}
