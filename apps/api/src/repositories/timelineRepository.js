import { pool } from "../db/pool.js";

function mapTimelineEvent(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    eventType: row.event_type,
    payload: row.event_payload_json,
    createdAt: row.created_at
  };
}

export async function createTimelineEvent(payload) {
  const result = await pool.query(
    `
      insert into plant_timeline_events (
        plant_id,
        event_type,
        event_payload_json
      )
      values ($1, $2, $3::jsonb)
      returning id, plant_id, event_type, event_payload_json, created_at
    `,
    [payload.plantId, payload.eventType, JSON.stringify(payload.payload ?? {})]
  );

  return mapTimelineEvent(result.rows[0]);
}

export async function listTimelineEventsByPlantId(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, event_type, event_payload_json, created_at
      from plant_timeline_events
      where plant_id = $1
      order by created_at desc
    `,
    [plantId]
  );

  return result.rows.map(mapTimelineEvent);
}
