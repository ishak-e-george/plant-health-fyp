import cors from "cors";
import express from "express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import apiRoutes from "./routes/index.js";

export function createApp() {
  const app = express();
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const uploadsDir = join(currentDir, "..", "..", "..", "uploads");

  app.use(cors());
  app.use(express.json());
  app.use("/uploads", express.static(uploadsDir));
  app.use("/api", apiRoutes);

  return app;
}
