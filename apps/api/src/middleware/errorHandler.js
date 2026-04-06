import multer from "multer";
import { AppError } from "../utils/http.js";

function mapPgError(error) {
  if (error?.code === "23505") {
    return {
      status: 409,
      code: "CONFLICT",
      message: "A record with the same unique value already exists."
    };
  }

  if (error?.code === "23503") {
    return {
      status: 400,
      code: "FOREIGN_KEY_VIOLATION",
      message: "The request references a related record that does not exist."
    };
  }

  return null;
}

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, { code: "ROUTE_NOT_FOUND" }));
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    res.status(error.status).json({
      ok: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });
    return;
  }

  if (error instanceof multer.MulterError) {
    res.status(400).json({
      ok: false,
      error: {
        code: "UPLOAD_ERROR",
        message: error.message
      }
    });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      ok: false,
      error: {
        code: "INVALID_JSON",
        message: "Request body must contain valid JSON."
      }
    });
    return;
  }

  const pgError = mapPgError(error);

  if (pgError) {
    res.status(pgError.status).json({
      ok: false,
      error: {
        code: pgError.code,
        message: pgError.message
      }
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    ok: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred."
    }
  });
}
