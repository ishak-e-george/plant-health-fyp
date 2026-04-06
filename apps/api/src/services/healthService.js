import { env } from "../config/env.js";
import { checkDatabaseConnection } from "../db/pool.js";

export async function getHealthStatus() {
  try {
    const database = await checkDatabaseConnection();

    return {
      status: "ok",
      service: "plant-health-api",
      environment: env.nodeEnv,
      database
    };
  } catch (error) {
    return {
      status: "degraded",
      service: "plant-health-api",
      environment: env.nodeEnv,
      database: {
        ok: false,
        message: error.message
      }
    };
  }
}
