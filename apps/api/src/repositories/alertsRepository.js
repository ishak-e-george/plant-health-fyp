import { pool } from "../db/pool.js";

function mapAlert(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    plantName: row.plant_name ?? null,
    alertType: row.alert_type,
    severity: row.severity,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at
  };
}

export async function createAlert(payload) {
  const result = await pool.query(
    `
      insert into alerts (
        plant_id,
        alert_type,
        severity,
        message,
        is_read
      )
      values ($1, $2, $3, $4, false)
      returning id, plant_id, alert_type, severity, message, is_read, created_at
    `,
    [payload.plantId, payload.alertType, payload.severity, payload.message]
  );

  return mapAlert(result.rows[0]);
}

export async function listAlertsByPlantId(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, alert_type, severity, message, is_read, created_at
      from alerts
      where plant_id = $1
      order by created_at desc
    `,
    [plantId]
  );

  return result.rows.map(mapAlert);
}

export async function listUnreadAlerts(limit = 10) {
  const result = await pool.query(
    `
      select
        a.id,
        a.plant_id,
        p.plant_name,
        a.alert_type,
        a.severity,
        a.message,
        a.is_read,
        a.created_at
      from alerts a
      inner join plants p on p.id = a.plant_id
      where a.is_read = false
      order by a.created_at desc
      limit $1
    `,
    [limit]
  );

  return result.rows.map(mapAlert);
}

export async function countUnreadAlerts() {
  const result = await pool.query(
    `
      select count(*)::int as total
      from alerts
      where is_read = false
    `
  );

  return result.rows[0]?.total ?? 0;
}

export async function markAlertAsRead(id) {
  const result = await pool.query(
    `
      update alerts
      set is_read = true
      where id = $1
      returning id, plant_id, alert_type, severity, message, is_read, created_at
    `,
    [id]
  );

  return mapAlert(result.rows[0]);
}
