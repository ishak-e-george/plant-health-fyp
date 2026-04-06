import { getPlantById } from "../repositories/plantsRepository.js";
import {
  createSensorDiagnosis,
  getLatestDiagnosisByPlantId,
  listDiagnosesByPlantId
} from "../repositories/diagnosesRepository.js";
import {
  createImageDiagnosis,
  getLatestImageDiagnosisByPlantId
} from "../repositories/imageDiagnosesRepository.js";
import {
  createFusedDiagnosis,
  getLatestFusedDiagnosisByPlantId,
  listFusedDiagnosesByPlantId
} from "../repositories/fusedDiagnosesRepository.js";
import { getPlantImageById, listPlantImages } from "../repositories/plantImagesRepository.js";
import { getLatestPlantReading, getReadingById } from "../repositories/readingsRepository.js";
import { fuseDiagnoses } from "../services/fusionService.js";
import { diagnosePlantImage } from "../services/imageDiagnosisService.js";
import { createAlertIfNeeded, logTimelineEvent } from "../services/plantHistoryService.js";
import { diagnoseSensorReading } from "../services/sensorDiagnosisService.js";
import {
  notFound,
  requireOneOf,
  requireUuid
} from "../utils/http.js";

export async function runSensorDiagnosis(req, res) {
  const plantId = req.body.plantId ? requireUuid(req.body.plantId, "plantId") : null;
  const readingId = req.body.readingId ? requireUuid(req.body.readingId, "readingId") : null;

  requireOneOf([plantId, readingId], "plantId or readingId is required.", {
    fields: ["plantId", "readingId"]
  });

  let reading = null;

  if (readingId) {
    reading = await getReadingById(readingId);
  } else if (plantId) {
    reading = await getLatestPlantReading(plantId);
  }

  if (!reading) {
    throw notFound("No sensor reading found for diagnosis.");
  }

  const diagnosis = diagnoseSensorReading(reading);
  const saved = await createSensorDiagnosis({
    plantId: reading.plantId,
    readingId: reading.id,
    label: diagnosis.diagnosisLabel,
    severity: diagnosis.severity,
    evidence: diagnosis.evidence,
    recommendation: diagnosis.recommendation,
    confidence: diagnosis.confidence
  });

  await logTimelineEvent(reading.plantId, "sensor_diagnosis_created", {
    diagnosisId: saved.id,
    label: saved.label,
    severity: saved.severity,
    recommendation: saved.recommendation
  });

  await createAlertIfNeeded({
    plantId: reading.plantId,
    alertType: "sensor_diagnosis",
    severity: saved.severity,
    message: `${saved.label}: ${saved.recommendation}`
  });

  res.status(201).json(saved);
}

export async function getLatestDiagnosis(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const fusedDiagnosis = await getLatestFusedDiagnosisByPlantId(plantId);

  if (fusedDiagnosis) {
    res.json(fusedDiagnosis);
    return;
  }

  const diagnosis = await getLatestDiagnosisByPlantId(plantId);

  if (!diagnosis) {
    throw notFound("No diagnosis found for this plant.");
  }

  res.json(diagnosis);
}

export async function getDiagnosisHistory(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const [sensorDiagnoses, fusedDiagnoses, imageDiagnoses] = await Promise.all([
    listDiagnosesByPlantId(plantId),
    listFusedDiagnosesByPlantId(plantId),
    listPlantImages(plantId)
  ]);

  res.json({
    sensorDiagnoses,
    fusedDiagnoses,
    imageDiagnoses: imageDiagnoses
      .filter((image) => image.diagnosis)
      .map((image) => ({
        imageId: image.id,
        imageUrl: image.imageUrl,
        uploadedAt: image.uploadedAt,
        ...image.diagnosis
      }))
  });
}

export async function runImageDiagnosis(req, res) {
  const plantId = req.body.plantId ? requireUuid(req.body.plantId, "plantId") : null;
  const imageId = req.body.imageId ? requireUuid(req.body.imageId, "imageId") : null;

  requireOneOf([plantId, imageId], "plantId or imageId is required.", {
    fields: ["plantId", "imageId"]
  });

  let image = null;

  if (imageId) {
    image = await getPlantImageById(imageId);
  } else if (plantId) {
    const images = await listPlantImages(plantId);
    image = images[0] ?? null;
  }

  if (!image) {
    throw notFound("No plant image found for diagnosis.");
  }

  const analysis = await diagnosePlantImage(`.${image.imageUrl}`);
  const saved = await createImageDiagnosis({
    plantImageId: image.id,
    issueLabel: analysis.issueLabel,
    confidence: analysis.confidence,
    visualNotes: analysis.visualNotes,
    recommendation: analysis.recommendation,
    hsvYellowingScore: analysis.hsvYellowingScore
  });

  await logTimelineEvent(image.plantId, "image_diagnosis_created", {
    diagnosisId: saved.id,
    issueLabel: saved.issueLabel,
    confidence: saved.confidence,
    recommendation: saved.recommendation
  });

  const imageSeverity =
    saved.issueLabel.toLowerCase().includes("healthy") || saved.issueLabel.toLowerCase().includes("no strong")
      ? "healthy"
      : saved.hsvYellowingScore !== null && saved.hsvYellowingScore >= 35
        ? "warning"
        : "mild";

  await createAlertIfNeeded({
    plantId: image.plantId,
    alertType: "image_diagnosis",
    severity: imageSeverity,
    message: `${saved.issueLabel}: ${saved.recommendation ?? "Inspect the latest uploaded image."}`
  });

  res.status(201).json(saved);
}

export async function getLatestImageDiagnosis(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const diagnosis = await getLatestImageDiagnosisByPlantId(plantId);

  if (!diagnosis) {
    throw notFound("No image diagnosis found for this plant.");
  }

  res.json(diagnosis);
}

export async function runFusionDiagnosis(req, res) {
  const plantId = requireUuid(req.body.plantId, "plantId");

  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const [sensorDiagnosis, imageDiagnosis, latestReading] = await Promise.all([
    getLatestDiagnosisByPlantId(plantId),
    getLatestImageDiagnosisByPlantId(plantId),
    getLatestPlantReading(plantId)
  ]);

  if (!sensorDiagnosis && !imageDiagnosis) {
    throw notFound("No sensor or image diagnosis found for fusion.");
  }

  const fused = fuseDiagnoses({
    sensorDiagnosis,
    imageDiagnosis,
    latestReading
  });

  const saved = await createFusedDiagnosis({
    plantId,
    sensorDiagnosisId: sensorDiagnosis?.id ?? null,
    imageDiagnosisId: imageDiagnosis?.id ?? null,
    healthScore: fused.healthScore,
    severity: fused.severity,
    likelyCause: fused.likelyCause,
    finalSummary: fused.finalSummary,
    confidence: fused.confidence,
    nextAction: fused.nextAction
  });

  await logTimelineEvent(plantId, "fused_diagnosis_created", {
    diagnosisId: saved.id,
    severity: saved.severity,
    healthScore: saved.healthScore,
    likelyCause: saved.likelyCause,
    nextAction: saved.nextAction
  });

  await createAlertIfNeeded({
    plantId,
    alertType: "fused_diagnosis",
    severity: saved.severity,
    message: saved.finalSummary
  });

  res.status(201).json(saved);
}

export async function getLatestFusedDiagnosis(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const diagnosis = await getLatestFusedDiagnosisByPlantId(plantId);

  if (!diagnosis) {
    throw notFound("No fused diagnosis found for this plant.");
  }

  res.json(diagnosis);
}
