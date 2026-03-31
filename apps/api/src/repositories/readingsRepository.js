import { pool } from "../db/pool.js";

function mapReading(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    zoneId: row.zone_id,
    deviceId: row.device_id,
    moisture: row.moisture === null ? null : Number(row.moisture),
    temperature: row.temperature === null ? null : Number(row.temperature),
    humidity: row.humidity === null ? null : Number(row.humidity),
    ph: row.ph === null ? null : Number(row.ph),
    ec: row.ec === null ? null : Number(row.ec),
    nitrogen: row.nitrogen === null ? null : Number(row.nitrogen),
    phosphorus: row.phosphorus === null ? null : Number(row.phosphorus),
    potassium: row.potassium === null ? null : Number(row.potassium),
    readingTime: row.reading_time,
    createdAt: row.created_at
  };
}

export async function getDeviceByEspIdentifier(espIdentifier) {
  const result = await pool.query(
    `
      select id, zone_id, plant_id
      from devices
      where esp_identifier = $1
    `,
    [espIdentifier]
  );

  return result.rows[0] ?? null;
}

export async function createSensorReading(payload) {
  const device = await getDeviceByEspIdentifier(payload.espIdentifier);

  if (!device) {
    return null;
  }

  const result = await pool.query(
    `
      insert into sensor_readings (
        plant_id,
        zone_id,
        device_id,
        moisture,
        temperature,
        humidity,
        ph,
        ec,
        nitrogen,
        phosphorus,
        potassium,
        reading_time
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      returning id, plant_id, zone_id, device_id, moisture, temperature, humidity, ph, ec, nitrogen, phosphorus, potassium, reading_time, created_at
    `,
    [
      payload.plantId ?? device.plant_id ?? null,
      payload.zoneId ?? device.zone_id ?? null,
      device.id,
      payload.moisture ?? null,
      payload.temperature ?? null,
      payload.humidity ?? null,
      payload.ph ?? null,
      payload.ec ?? null,
      payload.nitrogen ?? null,
      payload.phosphorus ?? null,
      payload.potassium ?? null,
      payload.timestamp
    ]
  );

  return mapReading(result.rows[0]);
}

export async function listPlantReadings(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, zone_id, device_id, moisture, temperature, humidity, ph, ec, nitrogen, phosphorus, potassium, reading_time, created_at
      from sensor_readings
      where plant_id = $1
      order by reading_time desc
    `,
    [plantId]
  );

  return result.rows.map(mapReading);
}

export async function getLatestPlantReading(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, zone_id, device_id, moisture, temperature, humidity, ph, ec, nitrogen, phosphorus, potassium, reading_time, created_at
      from sensor_readings
      where plant_id = $1
      order by reading_time desc
      limit 1
    `,
    [plantId]
  );

  return mapReading(result.rows[0]);
}

export async function getReadingById(id) {
  const result = await pool.query(
    `
      select id, plant_id, zone_id, device_id, moisture, temperature, humidity, ph, ec, nitrogen, phosphorus, potassium, reading_time, created_at
      from sensor_readings
      where id = $1
    `,
    [id]
  );

  return mapReading(result.rows[0]);
}

export async function listLatestDeviceReadings() {
  const result = await pool.query(
    `
      select distinct on (d.id)
        d.id as device_id,
        d.device_name,
        d.device_type,
        sr.moisture,
        sr.temperature,
        sr.humidity,
        sr.ph,
        sr.ec,
        sr.nitrogen,
        sr.phosphorus,
        sr.potassium,
        sr.reading_time
      from devices d
      left join sensor_readings sr on sr.device_id = d.id
      order by d.id, sr.reading_time desc nulls last
    `
  );

  return result.rows;
}
