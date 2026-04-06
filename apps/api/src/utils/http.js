const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class AppError extends Error {
  constructor(status, message, options = {}) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = options.code ?? "APP_ERROR";
    this.details = options.details ?? null;
  }
}

export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function badRequest(message, details) {
  return new AppError(400, message, { code: "BAD_REQUEST", details });
}

export function notFound(message, details) {
  return new AppError(404, message, { code: "NOT_FOUND", details });
}

export function requireUuid(value, fieldName) {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw badRequest(`${fieldName} must be a valid UUID.`, { field: fieldName });
  }

  return value;
}

export function requireNonEmptyString(value, fieldName) {
  if (typeof value !== "string" || value.trim() === "") {
    throw badRequest(`${fieldName} is required.`, { field: fieldName });
  }

  return value.trim();
}

export function optionalString(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw badRequest(`${fieldName} must be a string.`, { field: fieldName });
  }

  return value.trim() || null;
}

export function optionalUuid(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return requireUuid(value, fieldName);
}

export function optionalNumber(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const normalized = Number(value);

  if (!Number.isFinite(normalized)) {
    throw badRequest(`${fieldName} must be a valid number.`, { field: fieldName });
  }

  return normalized;
}

export function optionalObject(value, fieldName, fallback = {}) {
  if (value === undefined || value === null) {
    return fallback;
  }

  if (typeof value !== "object" || Array.isArray(value)) {
    throw badRequest(`${fieldName} must be an object.`, { field: fieldName });
  }

  return value;
}

export function optionalPosition(value, fieldName) {
  if (value === undefined || value === null) {
    return null;
  }

  if (!Array.isArray(value) || value.length !== 3) {
    throw badRequest(`${fieldName} must be an array of three numbers.`, { field: fieldName });
  }

  return value.map((item, index) => optionalNumber(item, `${fieldName}[${index}]`) ?? 0);
}

export function requireOneOf(values, message, details) {
  if (!values.some(Boolean)) {
    throw badRequest(message, details);
  }
}
