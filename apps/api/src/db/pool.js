import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseSsl ? { rejectUnauthorized: false } : false
});

export async function checkDatabaseConnection() {
  const client = await pool.connect();

  try {
    const result = await client.query("select now() as connected_at");
    return {
      ok: true,
      connectedAt: result.rows[0]?.connected_at ?? null
    };
  } finally {
    client.release();
  }
}
