import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const currentDir = dirname(fileURLToPath(import.meta.url));
const rootEnvPath = join(currentDir, "../../../../.env");

dotenv.config({ path: rootEnvPath });

function readEnv(name, fallback = undefined) {
  const value = process.env[name];

  if (value === undefined || value === "") {
    return fallback;
  }

  return value;
}

export const env = {
  nodeEnv: readEnv("NODE_ENV", "development"),
  port: Number(readEnv("PORT", 4000)),
  databaseUrl: readEnv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/smart_doctor"),
  databaseSsl: readEnv("DATABASE_SSL", "false") === "true"
};
