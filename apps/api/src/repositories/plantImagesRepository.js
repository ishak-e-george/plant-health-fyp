import { pool } from "../db/pool.js";

function mapPlantImage(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    plantId: row.plant_id,
    zoneId: row.zone_id,
    imageUrl: row.storage_path,
    sourceType: row.source_type,
    originalFilename: row.original_filename,
    mimeType: row.mime_type,
    uploadedAt: row.uploaded_at,
    diagnosis: row.issue_label
      ? {
          id: row.diagnosis_id,
          issueLabel: row.issue_label,
          confidence: Number(row.confidence),
          visualNotes: row.visual_notes,
          recommendation: row.recommendation,
          hsvYellowingScore:
            row.hsv_yellowing_score === null ? null : Number(row.hsv_yellowing_score),
          createdAt: row.diagnosis_created_at
        }
      : null
  };
}

export async function createPlantImage(payload) {
  const result = await pool.query(
    `
      insert into plant_images (
        plant_id,
        zone_id,
        storage_path,
        source_type,
        original_filename,
        mime_type
      )
      values ($1, $2, $3, $4, $5, $6)
      returning id, plant_id, zone_id, storage_path, source_type, original_filename, mime_type, uploaded_at
    `,
    [
      payload.plantId,
      payload.zoneId ?? null,
      payload.storagePath,
      payload.sourceType ?? "manual_upload",
      payload.originalFilename ?? null,
      payload.mimeType ?? null
    ]
  );

  return mapPlantImage(result.rows[0]);
}

export async function getPlantImageById(id) {
  const result = await pool.query(
    `
      select id, plant_id, zone_id, storage_path, source_type, original_filename, mime_type, uploaded_at
      from plant_images
      where id = $1
    `,
    [id]
  );

  return mapPlantImage(result.rows[0]);
}

export async function listPlantImages(plantId) {
  const result = await pool.query(
    `
      select
        pi.id,
        pi.plant_id,
        pi.zone_id,
        pi.storage_path,
        pi.source_type,
        pi.original_filename,
        pi.mime_type,
        pi.uploaded_at,
        idg.id as diagnosis_id,
        idg.issue_label,
        idg.confidence,
        idg.visual_notes,
        idg.recommendation,
        idg.hsv_yellowing_score,
        idg.created_at as diagnosis_created_at
      from plant_images pi
      left join lateral (
        select
          id,
          issue_label,
          confidence,
          visual_notes,
          recommendation,
          hsv_yellowing_score,
          created_at
        from image_diagnoses
        where plant_image_id = pi.id
        order by created_at desc
        limit 1
      ) idg on true
      where pi.plant_id = $1
      order by pi.uploaded_at desc
    `,
    [plantId]
  );

  return result.rows.map(mapPlantImage);
}
