import { pool } from "../db/pool.js";

function asNumber(value) {
  return value === null || value === undefined ? null : Number(value);
}

function formatPercent(value) {
  return value === null || value === undefined ? "--" : `${Math.round(Number(value))}%`;
}

function formatTemperature(value) {
  return value === null || value === undefined ? "--" : `${Math.round(Number(value))} C`;
}

function formatHumidity(value) {
  return value === null || value === undefined ? "--" : `${Math.round(Number(value))}%`;
}

function formatPh(value) {
  return value === null || value === undefined ? "--" : Number(value).toFixed(1);
}

function formatEc(value) {
  return value === null || value === undefined ? "--" : Number(value).toFixed(2);
}

function formatNutrient(value) {
  return value === null || value === undefined ? "--" : `${Math.round(Number(value))}`;
}

function calculateHealthScore(snapshot) {
  if (snapshot.fusedHealthScore !== null && snapshot.fusedHealthScore !== undefined) {
    return Math.max(Math.min(Math.round(snapshot.fusedHealthScore), 100), 0);
  }

  let score = 100;

  if (snapshot.moisture !== null) {
    if (snapshot.moisture < 25) score -= 25;
    else if (snapshot.moisture < 35) score -= 15;
    else if (snapshot.moisture < 45) score -= 8;
  }

  if (snapshot.temperature !== null) {
    if (snapshot.temperature >= 34) score -= 15;
    else if (snapshot.temperature >= 30) score -= 8;
    else if (snapshot.temperature <= 15) score -= 10;
  }

  if (snapshot.ph !== null && (snapshot.ph < 5.8 || snapshot.ph > 7.4)) {
    score -= 10;
  }

  if (snapshot.ec !== null && snapshot.ec > 2.4) {
    score -= 10;
  }

  const nutrientValues = [snapshot.nitrogen, snapshot.phosphorus, snapshot.potassium].filter(
    (value) => value !== null
  );
  const lowNutrients = nutrientValues.filter((value) => value < 35).length;
  score -= lowNutrients * 6;

  if (snapshot.severity === "critical") {
    score = Math.min(score, 45);
  } else if (snapshot.severity === "warning") {
    score = Math.min(score, 68);
  } else if (snapshot.severity === "mild") {
    score = Math.min(score, 82);
  } else if (snapshot.diagnosisLabel === "Stable sensor condition") {
    score = Math.max(score, 92);
  }

  return Math.max(Math.min(Math.round(score), 100), 0);
}

function deriveStatus(snapshot, healthScore) {
  if (snapshot.fusedSeverity) {
    if (snapshot.fusedSeverity === "critical") return "Critical";
    if (snapshot.fusedSeverity === "warning") return snapshot.fusedLikelyCause ?? "Warning";
    if (snapshot.fusedSeverity === "mild") return "Mild concern";
    return "Healthy";
  }

  if (snapshot.severity === "critical") {
    return "Critical";
  }

  if (snapshot.severity === "warning") {
    return snapshot.diagnosisLabel ?? "Needs attention";
  }

  if (snapshot.severity === "mild") {
    return "Monitor";
  }

  if (healthScore >= 85) {
    return "Healthy";
  }

  if (healthScore >= 70) {
    return "Mild concern";
  }

  return "Needs attention";
}

function buildSummary(snapshot, status, healthScore) {
  if (snapshot.fusedSummary) {
    return snapshot.fusedSummary;
  }

  if (snapshot.diagnosisLabel) {
    const recommendationText = snapshot.recommendation
      ? ` ${snapshot.recommendation}`
      : "";
    return `${snapshot.diagnosisLabel}. Current status is ${status.toLowerCase()} at ${healthScore}% health.${recommendationText}`;
  }

  return `No diagnosis has been generated yet. Current monitoring status is ${status.toLowerCase()} at ${healthScore}% health.`;
}

function buildCareTips(snapshot) {
  if (snapshot.fusedNextAction) {
    return [snapshot.fusedNextAction];
  }

  if (snapshot.recommendation) {
    return [snapshot.recommendation];
  }

  const tips = [];

  if (snapshot.moisture !== null && snapshot.moisture < 35) {
    tips.push("Inspect irrigation and recheck soil moisture after watering.");
  }

  if (snapshot.ph !== null && (snapshot.ph < 5.8 || snapshot.ph > 7.4)) {
    tips.push("Check pH balance to reduce nutrient uptake stress.");
  }

  if (snapshot.temperature !== null && snapshot.temperature >= 30) {
    tips.push("Reduce heat exposure during peak temperature hours if possible.");
  }

  if (tips.length === 0) {
    tips.push("Keep monitoring this plant and collect more readings for diagnosis.");
  }

  return tips;
}

function buildActivity(snapshot) {
  const activity = [];

  if (snapshot.readingTime) {
    activity.push(`Latest sensor reading captured at ${new Date(snapshot.readingTime).toLocaleString()}`);
  } else {
    activity.push("No sensor readings have been captured yet.");
  }

  if (snapshot.diagnosisCreatedAt && snapshot.diagnosisLabel) {
    activity.push(
      `Latest sensor diagnosis "${snapshot.diagnosisLabel}" saved at ${new Date(snapshot.diagnosisCreatedAt).toLocaleString()}`
    );
  } else {
    activity.push("No diagnosis history has been generated yet.");
  }

  if (snapshot.imageDiagnosisCreatedAt && snapshot.imageDiagnosisLabel) {
    activity.push(
      `Latest image diagnosis "${snapshot.imageDiagnosisLabel}" saved at ${new Date(snapshot.imageDiagnosisCreatedAt).toLocaleString()}`
    );
  }

  if (snapshot.fusedCreatedAt && snapshot.fusedSummary) {
    activity.push(
      `Latest fused diagnosis saved at ${new Date(snapshot.fusedCreatedAt).toLocaleString()}`
    );
  }

  activity.push("PostgreSQL-backed plant record loaded successfully.");
  return activity;
}

function mapSnapshot(row) {
  const snapshot = {
    id: row.id,
    userId: row.user_id,
    zoneId: row.zone_id,
    zoneName: row.zone_name,
    name: row.plant_name,
    species: row.species,
    variety: row.variety,
    location: row.location,
    plantedAt: row.planted_at,
    targetRanges: row.target_ranges_json,
    createdAt: row.created_at,
    readingId: row.reading_id,
    moisture: asNumber(row.moisture),
    temperature: asNumber(row.temperature),
    humidity: asNumber(row.humidity),
    ph: asNumber(row.ph),
    ec: asNumber(row.ec),
    nitrogen: asNumber(row.nitrogen),
    phosphorus: asNumber(row.phosphorus),
    potassium: asNumber(row.potassium),
    readingTime: row.reading_time,
    diagnosisId: row.diagnosis_id,
    diagnosisLabel: row.diagnosis_label,
    severity: row.severity,
    recommendation: row.recommendation,
    confidence: row.confidence === null ? null : Number(row.confidence),
    diagnosisCreatedAt: row.diagnosis_created_at,
    imageDiagnosisId: row.image_diagnosis_id,
    imageDiagnosisLabel: row.image_issue_label,
    imageRecommendation: row.image_recommendation,
    imageConfidence: row.image_confidence === null ? null : Number(row.image_confidence),
    imageDiagnosisCreatedAt: row.image_diagnosis_created_at,
    fusedDiagnosisId: row.fused_diagnosis_id,
    fusedHealthScore: row.fused_health_score === null ? null : Number(row.fused_health_score),
    fusedSeverity: row.fused_severity,
    fusedLikelyCause: row.fused_likely_cause,
    fusedSummary: row.fused_final_summary,
    fusedConfidence: row.fused_confidence === null ? null : Number(row.fused_confidence),
    fusedNextAction: row.fused_next_action,
    fusedCreatedAt: row.fused_created_at
  };

  const healthScore = calculateHealthScore(snapshot);
  const status = deriveStatus(snapshot, healthScore);

  return {
    ...snapshot,
    status,
    healthScore,
    summary: buildSummary(snapshot, status, healthScore),
    careTips: buildCareTips(snapshot),
    activity: buildActivity(snapshot),
    metrics: {
      moisture: formatPercent(snapshot.moisture),
      temperature: formatTemperature(snapshot.temperature),
      humidity: formatHumidity(snapshot.humidity),
      pH: formatPh(snapshot.ph),
      EC: formatEc(snapshot.ec),
      nitrogen: formatNutrient(snapshot.nitrogen),
      phosphorus: formatNutrient(snapshot.phosphorus),
      potassium: formatNutrient(snapshot.potassium)
    },
    moistureDisplay: formatPercent(snapshot.moisture),
    lastDiagnosis: snapshot.fusedLikelyCause ?? snapshot.imageDiagnosisLabel ?? snapshot.diagnosisLabel ?? "Pending",
    confidenceLabel:
      snapshot.fusedConfidence !== null
        ? `${Math.round(snapshot.fusedConfidence * 100)}%`
        : snapshot.imageConfidence !== null
          ? `${Math.round(snapshot.imageConfidence * 100)}%`
          : snapshot.confidence === null
            ? "Pending"
            : `${Math.round(snapshot.confidence * 100)}%`,
    recommendationText:
      snapshot.fusedNextAction ??
      snapshot.imageRecommendation ??
      snapshot.recommendation ??
      "Collect more readings to generate recommendations."
  };
}

const monitoringSnapshotQuery = `
  select
    p.id,
    p.user_id,
    p.zone_id,
    z.name as zone_name,
    p.plant_name,
    p.species,
    p.variety,
    p.location,
    p.planted_at,
    p.target_ranges_json,
    p.created_at,
    sr.id as reading_id,
    sr.moisture,
    sr.temperature,
    sr.humidity,
    sr.ph,
    sr.ec,
    sr.nitrogen,
    sr.phosphorus,
    sr.potassium,
    sr.reading_time,
    sd.id as diagnosis_id,
    sd.diagnosis_label,
    sd.severity,
    sd.recommendation,
    sd.confidence,
    sd.created_at as diagnosis_created_at,
    idg.id as image_diagnosis_id,
    idg.issue_label as image_issue_label,
    idg.recommendation as image_recommendation,
    idg.confidence as image_confidence,
    idg.created_at as image_diagnosis_created_at,
    fd.id as fused_diagnosis_id,
    fd.health_score as fused_health_score,
    fd.severity as fused_severity,
    fd.likely_cause as fused_likely_cause,
    fd.final_summary as fused_final_summary,
    fd.confidence as fused_confidence,
    fd.next_action as fused_next_action,
    fd.created_at as fused_created_at
  from plants p
  left join zones z on z.id = p.zone_id
  left join lateral (
    select
      id,
      moisture,
      temperature,
      humidity,
      ph,
      ec,
      nitrogen,
      phosphorus,
      potassium,
      reading_time
    from sensor_readings
    where plant_id = p.id
    order by reading_time desc nulls last, created_at desc
    limit 1
  ) sr on true
  left join lateral (
    select
      id,
      diagnosis_label,
      severity,
      recommendation,
      confidence,
      created_at
    from sensor_diagnoses
    where plant_id = p.id
    order by created_at desc
    limit 1
  ) sd on true
  left join lateral (
    select
      id,
      issue_label,
      recommendation,
      confidence,
      created_at
    from image_diagnoses
    where plant_image_id in (
      select id
      from plant_images
      where plant_id = p.id
    )
    order by created_at desc
    limit 1
  ) idg on true
  left join lateral (
    select
      id,
      health_score,
      severity,
      likely_cause,
      final_summary,
      confidence,
      next_action,
      created_at
    from fused_diagnoses
    where plant_id = p.id
    order by created_at desc
    limit 1
  ) fd on true
`;

export async function listPlantMonitoringSnapshots() {
  const result = await pool.query(`${monitoringSnapshotQuery} order by p.created_at desc`);
  return result.rows.map(mapSnapshot);
}

export async function getPlantMonitoringSnapshotById(id) {
  const result = await pool.query(`${monitoringSnapshotQuery} where p.id = $1`, [id]);
  return result.rows[0] ? mapSnapshot(result.rows[0]) : null;
}
