import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";

const currentDir = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(currentDir, "migrations");

async function ensureMigrationsTable() {
  await pool.query(`
    create table if not exists schema_migrations (
      id text primary key,
      applied_at timestamptz not null default now()
    )
  `);
}

async function getAppliedMigrations() {
  const result = await pool.query("select id from schema_migrations");
  return new Set(result.rows.map((row) => row.id));
}

async function applyMigration(fileName) {
  const sql = await readFile(join(migrationsDir, fileName), "utf8");

  await pool.query("begin");
  try {
    await pool.query(sql);
    await pool.query("insert into schema_migrations (id) values ($1)", [fileName]);
    await pool.query("commit");
    console.log(`Applied migration: ${fileName}`);
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function migrate() {
  await ensureMigrationsTable();

  const applied = await getAppliedMigrations();
  const files = (await readdir(migrationsDir))
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort();

  for (const fileName of files) {
    if (!applied.has(fileName)) {
      await applyMigration(fileName);
    }
  }

  console.log("Database migrations completed successfully.");
}

migrate().catch(async (error) => {
  console.error("Failed to run database migrations.");
  console.error(error);
  await pool.end();
  process.exit(1);
}).finally(async () => {
  await pool.end();
});
