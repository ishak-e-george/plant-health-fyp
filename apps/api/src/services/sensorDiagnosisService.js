function makeFinding({ severity, label, evidence, recommendation, confidence }) {
  return { severity, label, evidence, recommendation, confidence };
}

function compareSeverity(a, b) {
  const order = { healthy: 0, mild: 1, warning: 2, critical: 3 };
  return (order[b] ?? 0) - (order[a] ?? 0);
}

export function diagnoseSensorReading(reading) {
  const findings = [];

  if (reading.moisture !== null && reading.moisture < 30) {
    findings.push(
      makeFinding({
        severity: reading.moisture < 20 ? "critical" : "warning",
        label: "Dehydration risk",
        evidence: `Moisture is ${reading.moisture}% which is below the target threshold.`,
        recommendation: "Water the plant and recheck soil moisture after the next cycle.",
        confidence: 0.88
      })
    );
  }

  if (reading.temperature !== null && reading.moisture !== null && reading.temperature >= 28 && reading.moisture < 35) {
    findings.push(
      makeFinding({
        severity: "warning",
        label: "Heat stress risk",
        evidence: `Temperature is ${reading.temperature} C while moisture is ${reading.moisture}%.`,
        recommendation: "Reduce heat exposure and increase watering consistency during hotter periods.",
        confidence: 0.84
      })
    );
  }

  if (reading.ph !== null && (reading.ph < 5.5 || reading.ph > 7.5)) {
    findings.push(
      makeFinding({
        severity: "warning",
        label: "Nutrient uptake risk",
        evidence: `pH is ${reading.ph}, which is outside the preferred range.`,
        recommendation: "Adjust pH gradually and monitor future readings for stabilization.",
        confidence: 0.79
      })
    );
  }

  if (reading.ec !== null && reading.ec > 2.5) {
    findings.push(
      makeFinding({
        severity: "warning",
        label: "Salinity concern",
        evidence: `EC is ${reading.ec}, which suggests nutrient concentration may be too high.`,
        recommendation: "Review nutrient concentration and flush or dilute if needed.",
        confidence: 0.76
      })
    );
  }

  if (
    (reading.nitrogen !== null && reading.nitrogen < 10) ||
    (reading.phosphorus !== null && reading.phosphorus < 8) ||
    (reading.potassium !== null && reading.potassium < 10)
  ) {
    findings.push(
      makeFinding({
        severity: "mild",
        label: "Nutrient deficiency suspicion",
        evidence: `One or more nutrient values are below the expected baseline.`,
        recommendation: "Review nutrient mix and compare the next readings before making large adjustments.",
        confidence: 0.7
      })
    );
  }

  if (findings.length === 0) {
    findings.push(
      makeFinding({
        severity: "healthy",
        label: "Stable sensor condition",
        evidence: "Current sensor readings remain within the default acceptable range.",
        recommendation: "Continue regular monitoring and keep the current care routine.",
        confidence: 0.72
      })
    );
  }

  const primaryFinding = [...findings].sort((a, b) => compareSeverity(a.severity, b.severity))[0];

  return {
    diagnosisLabel: primaryFinding.label,
    severity: primaryFinding.severity,
    evidence: findings.map((finding) => finding.evidence),
    recommendation: primaryFinding.recommendation,
    confidence: primaryFinding.confidence,
    findings
  };
}
