import {
  createZone,
  deleteZone,
  getZoneById,
  listZones as listZonesFromDb,
  updateZone
} from "../repositories/zonesRepository.js";
import {
  notFound,
  optionalNumber,
  optionalPosition,
  optionalString,
  optionalUuid,
  requireNonEmptyString,
  requireUuid
} from "../utils/http.js";

function normalizeZonePayload(body) {
  return {
    userId: optionalUuid(body.userId, "userId"),
    name: requireNonEmptyString(body.name, "Zone name"),
    locationLabel: optionalString(body.locationLabel, "locationLabel"),
    position: optionalPosition(body.position, "position"),
    width: optionalNumber(body.width, "width"),
    depth: optionalNumber(body.depth, "depth"),
    color: optionalString(body.color, "color")
  };
}

export async function listZones(_req, res) {
  const zones = await listZonesFromDb();
  res.json(zones);
}

export async function getZone(req, res) {
  const zone = await getZoneById(requireUuid(req.params.id, "zone id"));

  if (!zone) {
    throw notFound("Zone not found.");
  }

  res.json(zone);
}

export async function createZoneRecord(req, res) {
  const payload = normalizeZonePayload(req.body);

  const zone = await createZone(payload);
  res.status(201).json(zone);
}

export async function updateZoneRecord(req, res) {
  const zoneId = requireUuid(req.params.id, "zone id");
  const existingZone = await getZoneById(zoneId);

  if (!existingZone) {
    throw notFound("Zone not found.");
  }

  const payload = normalizeZonePayload({ ...existingZone, ...req.body });

  const zone = await updateZone(zoneId, payload);
  res.json(zone);
}

export async function deleteZoneRecord(req, res) {
  const deleted = await deleteZone(requireUuid(req.params.id, "zone id"));

  if (!deleted) {
    throw notFound("Zone not found.");
  }

  res.status(204).send();
}
