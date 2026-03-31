import dotenv from "dotenv";

dotenv.config();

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
