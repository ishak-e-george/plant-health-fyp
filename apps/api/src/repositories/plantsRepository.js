import { pool } from "../db/pool.js";

function mapPlant(row) {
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

export async function listPlants() {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
      from plants
      order by created_at desc
    `
  );

  return result.rows.map(mapPlant);
}

export async function getPlantById(id) {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
      from plants
      where id = $1
    `,
    [id]
  );

  return mapPlant(result.rows[0]);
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

  return mapPlant(result.rows[0]);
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

  return mapPlant(result.rows[0]);
}

export async function deletePlant(id) {
  const result = await pool.query("delete from plants where id = $1 returning id", [id]);
  return result.rowCount > 0;
}
