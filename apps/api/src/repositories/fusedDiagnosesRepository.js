import { pool } from "../db/pool.js";

function mapFusedDiagnosis(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    sensorDiagnosisId: row.sensor_diagnosis_id,
    imageDiagnosisId: row.image_diagnosis_id,
    healthScore: Number(row.health_score),
    severity: row.severity,
    likelyCause: row.likely_cause,
    finalSummary: row.final_summary,
    confidence: Number(row.confidence),
    nextAction: row.next_action,
    createdAt: row.created_at
  };
}

export async function createFusedDiagnosis(payload) {
  const result = await pool.query(
    `
      insert into fused_diagnoses (
        plant_id,
        sensor_diagnosis_id,
        image_diagnosis_id,
        health_score,
        severity,
        likely_cause,
        final_summary,
        confidence,
        next_action
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      returning
        id,
        plant_id,
        sensor_diagnosis_id,
        image_diagnosis_id,
        health_score,
        severity,
        likely_cause,
        final_summary,
        confidence,
        next_action,
        created_at
    `,
    [
      payload.plantId,
      payload.sensorDiagnosisId ?? null,
      payload.imageDiagnosisId ?? null,
      payload.healthScore,
      payload.severity,
      payload.likelyCause ?? null,
      payload.finalSummary,
      payload.confidence,
      payload.nextAction ?? null
    ]
  );

  return mapFusedDiagnosis(result.rows[0]);
}

export async function getLatestFusedDiagnosisByPlantId(plantId) {
  const result = await pool.query(
    `
      select
        id,
        plant_id,
        sensor_diagnosis_id,
        image_diagnosis_id,
        health_score,
        severity,
        likely_cause,
        final_summary,
        confidence,
        next_action,
        created_at
      from fused_diagnoses
      where plant_id = $1
      order by created_at desc
      limit 1
    `,
    [plantId]
  );

  return mapFusedDiagnosis(result.rows[0]);
}

export async function listFusedDiagnosesByPlantId(plantId) {
  const result = await pool.query(
    `
      select
        id,
        plant_id,
        sensor_diagnosis_id,
        image_diagnosis_id,
        health_score,
        severity,
        likely_cause,
        final_summary,
        confidence,
        next_action,
        created_at
      from fused_diagnoses
      where plant_id = $1
      order by created_at desc
    `,
    [plantId]
  );

  return result.rows.map(mapFusedDiagnosis);
}
