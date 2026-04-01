function buildWhatHappened(snapshot) {
  if (snapshot.fusedSummary) {
    return snapshot.fusedSummary;
  }

  if (snapshot.imageDiagnosisLabel && snapshot.diagnosisLabel) {
    return `Sensor analysis detected ${snapshot.diagnosisLabel.toLowerCase()} and image analysis detected ${snapshot.imageDiagnosisLabel.toLowerCase()}.`;
  }

  if (snapshot.diagnosisLabel) {
    return `Sensor analysis detected ${snapshot.diagnosisLabel.toLowerCase()}.`;
  }

  if (snapshot.imageDiagnosisLabel) {
    return `Image analysis detected ${snapshot.imageDiagnosisLabel.toLowerCase()}.`;
  }

  return "No diagnosis has been generated yet. The system is showing the current monitoring state only.";
}

function buildLikelyReason(snapshot) {
  if (snapshot.fusedLikelyCause) {
    return snapshot.fusedLikelyCause;
  }

  if (snapshot.moisture !== null && snapshot.moisture < 35) {
    return `Soil moisture is low at ${Math.round(snapshot.moisture)}%.`;
  }

  if (snapshot.imageDiagnosisLabel) {
    return snapshot.imageDiagnosisLabel;
  }

  if (snapshot.diagnosisLabel) {
    return snapshot.diagnosisLabel;
  }

  return "More sensor readings and image evidence are needed before the system can explain the likely cause.";
}

function buildEvidence(snapshot) {
  const evidence = [];

  if (snapshot.moisture !== null) {
    evidence.push(`Moisture ${Math.round(snapshot.moisture)}%`);
  }

  if (snapshot.temperature !== null) {
    evidence.push(`Temperature ${Math.round(snapshot.temperature)} C`);
  }

  if (snapshot.ph !== null) {
    evidence.push(`pH ${snapshot.ph.toFixed(1)}`);
  }

  if (snapshot.imageDiagnosisLabel) {
    evidence.push(`Image result: ${snapshot.imageDiagnosisLabel}`);
  }

  if (snapshot.fusedHealthScore !== null && snapshot.fusedHealthScore !== undefined) {
    evidence.push(`Fused health score ${Math.round(snapshot.fusedHealthScore)}%`);
  }

  return evidence;
}

function buildRecommendedActions(snapshot) {
  const actions = [];

  if (snapshot.fusedNextAction) {
    actions.push(snapshot.fusedNextAction);
  } else if (snapshot.imageRecommendation) {
    actions.push(snapshot.imageRecommendation);
  } else if (snapshot.recommendation) {
    actions.push(snapshot.recommendation);
  }

  if (snapshot.moisture !== null && snapshot.moisture < 35) {
    actions.push("Recheck moisture after the next irrigation cycle.");
  }

  if (snapshot.imageDiagnosisLabel) {
    actions.push("Compare the next image upload with this result to confirm whether the visual issue is spreading.");
  }

  if (actions.length === 0) {
    actions.push("Continue monitoring and collect more readings before making treatment changes.");
  }

  return [...new Set(actions)];
}

function buildConfidenceNote(snapshot) {
  if (snapshot.fusedConfidence !== null && snapshot.fusedConfidence !== undefined) {
    return `Fused diagnosis confidence is ${Math.round(snapshot.fusedConfidence * 100)}%.`;
  }

  if (snapshot.imageConfidence !== null && snapshot.imageConfidence !== undefined) {
    return `Image diagnosis confidence is ${Math.round(snapshot.imageConfidence * 100)}%.`;
  }

  if (snapshot.confidence !== null && snapshot.confidence !== undefined) {
    return `Sensor diagnosis confidence is ${Math.round(snapshot.confidence * 100)}%.`;
  }

  return "Confidence is limited because the plant does not yet have enough diagnosis history.";
}

export function buildPlantExplanation(snapshot) {
  return {
    whatHappened: buildWhatHappened(snapshot),
    likelyReason: buildLikelyReason(snapshot),
    evidence: buildEvidence(snapshot),
    recommendedActions: buildRecommendedActions(snapshot),
    confidenceNote: buildConfidenceNote(snapshot)
  };
}
