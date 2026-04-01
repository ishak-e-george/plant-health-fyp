import { pool } from "../db/pool.js";
import {
  getPlantMonitoringSnapshotById,
  listPlantMonitoringSnapshots
} from "./plantMonitoringRepository.js";
import { buildPlantExplanation } from "../services/explanationService.js";

function mapPlantBase(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    zoneId: row.zone_id,
    name: row.plant_name,
    species: row.species,
    variety: row.variety,
    location: row.location,
    plantedAt: row.planted_at,
    targetRanges: row.target_ranges_json,
    createdAt: row.created_at
  };
}

function mapPlantListItem(snapshot) {
  return {
    id: snapshot.id,
    userId: snapshot.userId,
    zoneId: snapshot.zoneId,
    name: snapshot.name,
    species: snapshot.species,
    variety: snapshot.variety,
    location: snapshot.location,
    plantedAt: snapshot.plantedAt,
    targetRanges: snapshot.targetRanges,
    createdAt: snapshot.createdAt,
    status: snapshot.status,
    moisture: snapshot.moistureDisplay,
    lastUpdated: snapshot.readingTime
      ? new Date(snapshot.readingTime).toLocaleString()
      : "No readings yet",
    healthScore: snapshot.healthScore,
    lastDiagnosis: snapshot.lastDiagnosis
  };
}

function mapPlantDetail(snapshot) {
  if (!snapshot) {
    return null;
  }

  const explanation = buildPlantExplanation(snapshot);

  return {
    id: snapshot.id,
    name: snapshot.name,
    variety: snapshot.variety ?? snapshot.species ?? "",
    location: snapshot.location ?? snapshot.zoneName ?? "",
    status: snapshot.status,
    healthScore: snapshot.healthScore,
    summary: snapshot.summary,
    metrics: snapshot.metrics,
    careTips: snapshot.careTips,
    activity: snapshot.activity,
    explanation
  };
}

export async function listPlants() {
  const snapshots = await listPlantMonitoringSnapshots();
  return snapshots.map(mapPlantListItem);
}

export async function getPlantById(id) {
  const snapshot = await getPlantMonitoringSnapshotById(id);
  return mapPlantDetail(snapshot);
}

export async function createPlant(payload) {
  const result = await pool.query(
    `
      insert into plants (
        user_id,
        zone_id,
        plant_name,
        species,
        variety,
        location,
        planted_at,
        target_ranges_json
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
      returning id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
    `,
    [
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.name,
      payload.species ?? null,
      payload.variety ?? null,
      payload.location ?? null,
      payload.plantedAt ?? null,
      JSON.stringify(payload.targetRanges ?? {})
    ]
  );

  return mapPlantBase(result.rows[0]);
}

export async function updatePlant(id, payload) {
  const result = await pool.query(
    `
      update plants
      set
        user_id = $2,
        zone_id = $3,
        plant_name = $4,
        species = $5,
        variety = $6,
        location = $7,
        planted_at = $8,
        target_ranges_json = $9::jsonb
      where id = $1
      returning id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
    `,
    [
      id,
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.name,
      payload.species ?? null,
      payload.variety ?? null,
      payload.location ?? null,
      payload.plantedAt ?? null,
      JSON.stringify(payload.targetRanges ?? {})
    ]
  );

  return mapPlantBase(result.rows[0]);
}

export async function deletePlant(id) {
  const result = await pool.query("delete from plants where id = $1 returning id", [id]);
  return result.rowCount > 0;
}
