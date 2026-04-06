import { pool } from "../db/pool.js";

function mapSensorDiagnosis(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    readingId: row.reading_id,
    label: row.diagnosis_label,
    severity: row.severity,
    evidence: row.evidence_json,
    recommendation: row.recommendation,
    confidence: Number(row.confidence),
    createdAt: row.created_at
  };
}

export async function createSensorDiagnosis(payload) {
  const result = await pool.query(
    `
      insert into sensor_diagnoses (
        plant_id,
        reading_id,
        diagnosis_label,
        severity,
        evidence_json,
        recommendation,
        confidence
      )
      values ($1, $2, $3, $4, $5::jsonb, $6, $7)
      returning id, plant_id, reading_id, diagnosis_label, severity, evidence_json, recommendation, confidence, created_at
    `,
    [
      payload.plantId,
      payload.readingId,
      payload.label,
      payload.severity,
      JSON.stringify(payload.evidence ?? []),
      payload.recommendation,
      payload.confidence
    ]
  );

  return mapSensorDiagnosis(result.rows[0]);
}

export async function getLatestDiagnosisByPlantId(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, reading_id, diagnosis_label, severity, evidence_json, recommendation, confidence, created_at
      from sensor_diagnoses
      where plant_id = $1
      order by created_at desc
      limit 1
    `,
    [plantId]
  );

  return mapSensorDiagnosis(result.rows[0]);
}

export async function listDiagnosesByPlantId(plantId) {
  const result = await pool.query(
    `
      select id, plant_id, reading_id, diagnosis_label, severity, evidence_json, recommendation, confidence, created_at
      from sensor_diagnoses
      where plant_id = $1
      order by created_at desc
    `,
    [plantId]
  );

  return result.rows.map(mapSensorDiagnosis);
}
