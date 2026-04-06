import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pool } from "./pool.js";

const currentDir = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(currentDir, "schema.sql");

async function initializeDatabase() {
  const schema = await readFile(schemaPath, "utf8");

  try {
    await pool.query(schema);
    console.log("Database schema initialized successfully.");
  } finally {
    await pool.end();
  }
}

initializeDatabase().catch((error) => {
  console.error("Failed to initialize database schema.");
  console.error(error);
  process.exit(1);
});
