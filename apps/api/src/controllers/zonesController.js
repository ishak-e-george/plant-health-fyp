import {
  createZone,
  deleteZone,
  getZoneById,
  listZones as listZonesFromDb,
  updateZone
} from "../repositories/zonesRepository.js";

function normalizeZonePayload(body) {
  return {
    userId: body.userId,
    name: body.name,
    locationLabel: body.locationLabel,
    position: body.position,
    width: body.width,
    depth: body.depth,
    color: body.color
  };
}

export async function listZones(_req, res) {
  const zones = await listZonesFromDb();
  res.json(zones);
}

export async function getZone(req, res) {
  const zone = await getZoneById(req.params.id);

  if (!zone) {
    res.status(404).json({ message: "Zone not found" });
    return;
  }

  res.json(zone);
}

export async function createZoneRecord(req, res) {
  const payload = normalizeZonePayload(req.body);

  if (!payload.name) {
    res.status(400).json({ message: "Zone name is required" });
    return;
  }

  const zone = await createZone(payload);
  res.status(201).json(zone);
}

export async function updateZoneRecord(req, res) {
  const existingZone = await getZoneById(req.params.id);

  if (!existingZone) {
    res.status(404).json({ message: "Zone not found" });
    return;
  }

  const payload = normalizeZonePayload({ ...existingZone, ...req.body });

  if (!payload.name) {
    res.status(400).json({ message: "Zone name is required" });
    return;
  }

  const zone = await updateZone(req.params.id, payload);
  res.json(zone);
}

export async function deleteZoneRecord(req, res) {
  const deleted = await deleteZone(req.params.id);

  if (!deleted) {
    res.status(404).json({ message: "Zone not found" });
    return;
  }

  res.status(204).send();
}
