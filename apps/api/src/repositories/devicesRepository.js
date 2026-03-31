import { pool } from "../db/pool.js";

function mapDevice(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    zoneId: row.zone_id,
    plantId: row.plant_id,
    name: row.device_name,
    espIdentifier: row.esp_identifier,
    type: row.device_type,
    createdAt: row.created_at
  };
}

export async function listDevices() {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_id, device_name, esp_identifier, device_type, created_at
      from devices
      order by created_at desc
    `
  );

  return result.rows.map(mapDevice);
}

export async function getDeviceById(id) {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_id, device_name, esp_identifier, device_type, created_at
      from devices
      where id = $1
    `,
    [id]
  );

  return mapDevice(result.rows[0]);
}

export async function createDevice(payload) {
  const result = await pool.query(
    `
      insert into devices (
        user_id,
        zone_id,
        plant_id,
        device_name,
        esp_identifier,
        device_type
      )
      values ($1, $2, $3, $4, $5, $6)
      returning id, user_id, zone_id, plant_id, device_name, esp_identifier, device_type, created_at
    `,
    [
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.plantId ?? null,
      payload.name,
      payload.espIdentifier,
      payload.type
    ]
  );

  return mapDevice(result.rows[0]);
}

export async function updateDevice(id, payload) {
  const result = await pool.query(
    `
      update devices
      set
        user_id = $2,
        zone_id = $3,
        plant_id = $4,
        device_name = $5,
        esp_identifier = $6,
        device_type = $7
      where id = $1
      returning id, user_id, zone_id, plant_id, device_name, esp_identifier, device_type, created_at
    `,
    [
      id,
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.plantId ?? null,
      payload.name,
      payload.espIdentifier,
      payload.type
    ]
  );

  return mapDevice(result.rows[0]);
}

export async function deleteDevice(id) {
  const result = await pool.query("delete from devices where id = $1 returning id", [id]);
  return result.rowCount > 0;
}
