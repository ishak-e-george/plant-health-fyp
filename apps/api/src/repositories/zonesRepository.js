import { pool } from "../db/pool.js";

function mapZone(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    locationLabel: row.location_label,
    position: [
      Number(row.position_x),
      Number(row.position_y),
      Number(row.position_z)
    ],
    width: Number(row.width),
    depth: Number(row.depth),
    color: row.color,
    createdAt: row.created_at
  };
}

export async function listZones() {
  const result = await pool.query(
    `
      select id, user_id, name, location_label, position_x, position_y, position_z, width, depth, color, created_at
      from zones
      order by created_at desc
    `
  );

  return result.rows.map(mapZone);
}

export async function getZoneById(id) {
  const result = await pool.query(
    `
      select id, user_id, name, location_label, position_x, position_y, position_z, width, depth, color, created_at
      from zones
      where id = $1
    `,
    [id]
  );

  return mapZone(result.rows[0]);
}

export async function createZone(payload) {
  const result = await pool.query(
    `
      insert into zones (
        user_id,
        name,
        location_label,
        position_x,
        position_y,
        position_z,
        width,
        depth,
        color
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      returning id, user_id, name, location_label, position_x, position_y, position_z, width, depth, color, created_at
    `,
    [
      payload.userId ?? null,
      payload.name,
      payload.locationLabel ?? null,
      payload.position?.[0] ?? 0,
      payload.position?.[1] ?? 0,
      payload.position?.[2] ?? 0,
      payload.width ?? 1,
      payload.depth ?? 1,
      payload.color ?? null
    ]
  );

  return mapZone(result.rows[0]);
}

export async function updateZone(id, payload) {
  const result = await pool.query(
    `
      update zones
      set
        user_id = $2,
        name = $3,
        location_label = $4,
        position_x = $5,
        position_y = $6,
        position_z = $7,
        width = $8,
        depth = $9,
        color = $10
      where id = $1
      returning id, user_id, name, location_label, position_x, position_y, position_z, width, depth, color, created_at
    `,
    [
      id,
      payload.userId ?? null,
      payload.name,
      payload.locationLabel ?? null,
      payload.position?.[0] ?? 0,
      payload.position?.[1] ?? 0,
      payload.position?.[2] ?? 0,
      payload.width ?? 1,
      payload.depth ?? 1,
      payload.color ?? null
    ]
  );

  return mapZone(result.rows[0]);
}

export async function deleteZone(id) {
  const result = await pool.query("delete from zones where id = $1 returning id", [id]);
  return result.rowCount > 0;
}
