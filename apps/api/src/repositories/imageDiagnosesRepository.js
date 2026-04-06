import { pool } from "../db/pool.js";

function mapImageDiagnosis(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantImageId: row.plant_image_id,
    issueLabel: row.issue_label,
    confidence: Number(row.confidence),
    visualNotes: row.visual_notes,
    recommendation: row.recommendation,
    hsvYellowingScore:
      row.hsv_yellowing_score === null ? null : Number(row.hsv_yellowing_score),
    createdAt: row.created_at
  };
}

export async function createImageDiagnosis(payload) {
  const result = await pool.query(
    `
      insert into image_diagnoses (
        plant_image_id,
        issue_label,
        confidence,
        visual_notes,
        recommendation,
        hsv_yellowing_score
      )
      values ($1, $2, $3, $4, $5, $6)
      returning id, plant_image_id, issue_label, confidence, visual_notes, recommendation, hsv_yellowing_score, created_at
    `,
    [
      payload.plantImageId,
      payload.issueLabel,
      payload.confidence,
      payload.visualNotes ?? null,
      payload.recommendation ?? null,
      payload.hsvYellowingScore ?? null
    ]
  );

  return mapImageDiagnosis(result.rows[0]);
}

export async function getLatestImageDiagnosisByPlantId(plantId) {
  const result = await pool.query(
    `
      select
        idg.id,
        idg.plant_image_id,
        idg.issue_label,
        idg.confidence,
        idg.visual_notes,
        idg.recommendation,
        idg.hsv_yellowing_score,
        idg.created_at
      from image_diagnoses idg
      inner join plant_images pi on pi.id = idg.plant_image_id
      where pi.plant_id = $1
      order by idg.created_at desc
      limit 1
    `,
    [plantId]
  );

  return mapImageDiagnosis(result.rows[0]);
}
