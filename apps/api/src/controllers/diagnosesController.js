import { getPlantById } from "../repositories/plantsRepository.js";
import {
  createSensorDiagnosis,
  getLatestDiagnosisByPlantId,
  listDiagnosesByPlantId
} from "../repositories/diagnosesRepository.js";
import { getLatestPlantReading, getReadingById } from "../repositories/readingsRepository.js";
import { diagnoseSensorReading } from "../services/sensorDiagnosisService.js";

export async function runSensorDiagnosis(req, res) {
  const { plantId, readingId } = req.body;

  if (!plantId && !readingId) {
    res.status(400).json({ message: "plantId or readingId is required" });
    return;
  }

  let reading = null;

  if (readingId) {
    reading = await getReadingById(readingId);
  } else if (plantId) {
    reading = await getLatestPlantReading(plantId);
  }

  if (!reading) {
    res.status(404).json({ message: "No sensor reading found for diagnosis" });
    return;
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

  res.status(201).json(saved);
}

export async function getLatestDiagnosis(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const diagnosis = await getLatestDiagnosisByPlantId(req.params.id);

  if (!diagnosis) {
    res.status(404).json({ message: "No diagnosis found for this plant" });
    return;
  }

  res.json(diagnosis);
}

export async function getDiagnosisHistory(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const diagnoses = await listDiagnosesByPlantId(req.params.id);
  res.json(diagnoses);
}
