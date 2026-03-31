import { pool } from "../db/pool.js";
import { countUnreadAlerts, listUnreadAlerts } from "./alertsRepository.js";
import { listPlantMonitoringSnapshots } from "./plantMonitoringRepository.js";

const fallbackTrend = [
  { day: "Mon", value: 62 },
  { day: "Tue", value: 58 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 51 },
  { day: "Fri", value: 49 },
  { day: "Sat", value: 53 },
  { day: "Sun", value: 57 }
];

function buildAlerts(alerts) {
  return alerts.slice(0, 3).map((alert) => ({
    id: alert.id,
    plant: alert.plantName ?? "Plant",
    status: alert.severity,
    detail: alert.message
  }));
}

function buildDiagnoses(snapshots) {
  return snapshots
    .filter((snapshot) => snapshot.lastDiagnosis !== "Pending")
    .slice(0, 3)
    .map((snapshot) => ({
      id: snapshot.id,
      name: snapshot.name,
      issue: snapshot.lastDiagnosis,
      confidence: snapshot.confidenceLabel,
      action: snapshot.recommendationText
    }));
}

function buildTasks(snapshots) {
  const nextActions = snapshots
    .filter((snapshot) => snapshot.status !== "Healthy")
    .slice(0, 3)
    .map((snapshot, index) => ({
      id: index + 1,
      title: `Review ${snapshot.name}`,
      time: snapshot.readingTime
        ? new Date(snapshot.readingTime).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })
        : "Any time",
      detail: snapshot.recommendationText
    }));

  if (nextActions.length > 0) {
    return nextActions;
  }

  return [
    {
      id: 1,
      title: "Collect more readings",
      time: "Any time",
      detail: "The dashboard is connected to PostgreSQL. Continue ingesting live sensor data."
    }
  ];
}

function buildHealthOverview(snapshots) {
  if (snapshots.length === 0) {
    return {
      overallHealth: 0,
      healthyPlants: 0,
      needAction: 0
    };
  }

  const overallHealth = Math.round(
    snapshots.reduce((total, snapshot) => total + snapshot.healthScore, 0) / snapshots.length
  );
  const healthyPlants = snapshots.filter((snapshot) => snapshot.status === "Healthy").length;

  return {
    overallHealth,
    healthyPlants,
    needAction: Math.max(snapshots.length - healthyPlants, 0)
  };
}

export async function getDashboardData() {
  const [snapshots, devicesResult, unreadAlerts, unreadAlertCount] = await Promise.all([
    listPlantMonitoringSnapshots(),
    pool.query(
      `
        select id
        from devices
      `
    ),
    listUnreadAlerts(10),
    countUnreadAlerts()
  ]);

  const alerts = buildAlerts(unreadAlerts);
  const diagnoses = buildDiagnoses(snapshots);
  const healthOverview = buildHealthOverview(snapshots);

  return {
    metrics: {
      sensorNodes: devicesResult.rowCount,
      trackedPlants: snapshots.length,
      openAlerts: unreadAlertCount,
      waterUsedToday: "0 L"
    },
    moistureTrend: fallbackTrend,
    tasks: buildTasks(snapshots),
    alerts,
    diagnoses,
    healthOverview
  };
}

export async function getDiagnoses() {
  const snapshots = await listPlantMonitoringSnapshots();
  const diagnoses = snapshots.map((snapshot) => {
    if (snapshot.fusedDiagnosisId) {
      return {
        id: snapshot.fusedDiagnosisId,
        name: snapshot.name,
        issue: snapshot.fusedLikelyCause ?? snapshot.lastDiagnosis,
        confidence: snapshot.confidenceLabel,
        action: snapshot.recommendationText,
        createdAt: snapshot.fusedCreatedAt
      };
    }

    if (snapshot.imageDiagnosisId) {
      return {
        id: snapshot.imageDiagnosisId,
        name: snapshot.name,
        issue: snapshot.imageDiagnosisLabel,
        confidence: snapshot.confidenceLabel,
        action: snapshot.recommendationText,
        createdAt: snapshot.imageDiagnosisCreatedAt
      };
    }

    if (snapshot.lastDiagnosis === "Pending") {
      return null;
    }

    return {
      id: snapshot.id,
      name: snapshot.name,
      issue: snapshot.lastDiagnosis,
      confidence: snapshot.confidenceLabel,
      action: snapshot.recommendationText,
      createdAt: snapshot.diagnosisCreatedAt
    };
  });

  return diagnoses
    .filter(Boolean)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map(({ createdAt, ...diagnosis }) => diagnosis);
}
