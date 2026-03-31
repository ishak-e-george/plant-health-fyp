function severityRank(severity) {
  if (severity === "critical") return 3;
  if (severity === "warning") return 2;
  if (severity === "mild") return 1;
  return 0;
}

function normalizeSensorPenalty(sensorDiagnosis, reading) {
  let penalty = 0;

  if (sensorDiagnosis) {
    if (sensorDiagnosis.severity === "critical") penalty += 40;
    else if (sensorDiagnosis.severity === "warning") penalty += 28;
    else if (sensorDiagnosis.severity === "mild") penalty += 16;
  }

  if (reading?.moisture !== null && reading?.moisture !== undefined) {
    if (reading.moisture < 25) penalty += 18;
    else if (reading.moisture < 35) penalty += 10;
  }

  if (reading?.ph !== null && reading?.ph !== undefined && (reading.ph < 5.8 || reading.ph > 7.4)) {
    penalty += 8;
  }

  if (reading?.ec !== null && reading?.ec !== undefined && reading.ec > 2.4) {
    penalty += 8;
  }

  const nutrientValues = [reading?.nitrogen, reading?.phosphorus, reading?.potassium].filter(
    (value) => value !== null && value !== undefined
  );
  penalty += nutrientValues.filter((value) => Number(value) < 35).length * 4;

  return penalty;
}

function normalizeImagePenalty(imageDiagnosis) {
  if (!imageDiagnosis) {
    return 0;
  }

  let penalty = 0;
  const label = imageDiagnosis.issueLabel.toLowerCase();
  const yellowing = imageDiagnosis.hsvYellowingScore ?? 0;

  if (label.includes("chlorosis")) {
    penalty += 18;
  } else if (label.includes("stress")) {
    penalty += 14;
  } else if (label.includes("healthy")) {
    penalty -= 4;
  }

  if (yellowing >= 40) penalty += 14;
  else if (yellowing >= 20) penalty += 8;
  else if (yellowing >= 10) penalty += 4;

  return Math.max(penalty, 0);
}

function deriveSeverity(healthScore, sensorDiagnosis, imageDiagnosis) {
  const highestSignal = Math.max(
    severityRank(sensorDiagnosis?.severity),
    imageDiagnosis && !imageDiagnosis.issueLabel.toLowerCase().includes("healthy") ? 1 : 0
  );

  if (healthScore < 50 || highestSignal >= 3) return "critical";
  if (healthScore < 70 || highestSignal >= 2) return "warning";
  if (healthScore < 85 || highestSignal >= 1) return "mild";
  return "healthy";
}

function buildLikelyCause(sensorDiagnosis, imageDiagnosis) {
  if (sensorDiagnosis && imageDiagnosis) {
    return `${sensorDiagnosis.label} with ${imageDiagnosis.issueLabel.toLowerCase()}`;
  }

  if (sensorDiagnosis) {
    return sensorDiagnosis.label;
  }

  if (imageDiagnosis) {
    return imageDiagnosis.issueLabel;
  }

  return "No clear cause yet";
}

function buildSummary(healthScore, severity, sensorDiagnosis, imageDiagnosis, likelyCause) {
  const sourceText =
    sensorDiagnosis && imageDiagnosis
      ? "sensor and image findings"
      : sensorDiagnosis
        ? "sensor findings"
        : imageDiagnosis
          ? "image findings"
          : "limited data";

  return `Fused ${severity} assessment at ${healthScore}% health based on ${sourceText}. Likely cause: ${likelyCause}.`;
}

function buildNextAction(sensorDiagnosis, imageDiagnosis, severity) {
  if (sensorDiagnosis?.recommendation && imageDiagnosis?.recommendation) {
    return `${sensorDiagnosis.recommendation} ${imageDiagnosis.recommendation}`;
  }

  if (sensorDiagnosis?.recommendation) {
    return sensorDiagnosis.recommendation;
  }

  if (imageDiagnosis?.recommendation) {
    return imageDiagnosis.recommendation;
  }

  if (severity === "healthy") {
    return "Continue monitoring and collect more data for trend analysis.";
  }

  return "Collect more sensor readings and upload a clearer plant image before the next diagnosis.";
}

function buildConfidence(sensorDiagnosis, imageDiagnosis) {
  const values = [sensorDiagnosis?.confidence, imageDiagnosis?.confidence].filter(
    (value) => value !== null && value !== undefined
  );

  if (values.length === 0) {
    return 0.5;
  }

  const average = values.reduce((total, value) => total + Number(value), 0) / values.length;
  return Number(Math.min(0.98, Math.max(0.55, average)).toFixed(2));
}

export function fuseDiagnoses({ sensorDiagnosis, imageDiagnosis, latestReading }) {
  const sensorPenalty = normalizeSensorPenalty(sensorDiagnosis, latestReading);
  const imagePenalty = normalizeImagePenalty(imageDiagnosis);
  const healthScore = Math.max(0, Math.min(100, Math.round(100 - sensorPenalty - imagePenalty)));
  const severity = deriveSeverity(healthScore, sensorDiagnosis, imageDiagnosis);
  const likelyCause = buildLikelyCause(sensorDiagnosis, imageDiagnosis);
  const finalSummary = buildSummary(
    healthScore,
    severity,
    sensorDiagnosis,
    imageDiagnosis,
    likelyCause
  );

  return {
    healthScore,
    severity,
    likelyCause,
    finalSummary,
    confidence: buildConfidence(sensorDiagnosis, imageDiagnosis),
    nextAction: buildNextAction(sensorDiagnosis, imageDiagnosis, severity)
  };
}
