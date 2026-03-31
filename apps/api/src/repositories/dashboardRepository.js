import { pool } from "../db/pool.js";
import { getLatestImageDiagnosisByPlantId } from "./imageDiagnosesRepository.js";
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

function buildAlerts(snapshots) {
  return snapshots
    .filter((snapshot) => snapshot.status !== "Healthy")
    .slice(0, 3)
    .map((snapshot) => ({
      id: snapshot.id,
      plant: snapshot.name,
      status: snapshot.status,
      detail: snapshot.summary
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
  const [snapshots, devicesResult] = await Promise.all([
    listPlantMonitoringSnapshots(),
    pool.query(
      `
        select id
        from devices
      `
    )
  ]);

  const alerts = buildAlerts(snapshots);
  const diagnoses = buildDiagnoses(snapshots);
  const healthOverview = buildHealthOverview(snapshots);

  return {
    metrics: {
      sensorNodes: devicesResult.rowCount,
      trackedPlants: snapshots.length,
      openAlerts: alerts.length,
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
  const diagnoses = await Promise.all(
    snapshots.map(async (snapshot) => {
      const latestImageDiagnosis = await getLatestImageDiagnosisByPlantId(snapshot.id);

      const latestSensorDiagnosis = snapshot.lastDiagnosis === "Pending"
        ? null
        : {
            issue: snapshot.lastDiagnosis,
            confidence: snapshot.confidenceLabel,
            action: snapshot.recommendationText,
            createdAt: snapshot.diagnosisCreatedAt
          };

      if (
        latestImageDiagnosis &&
        (!latestSensorDiagnosis ||
          new Date(latestImageDiagnosis.createdAt) > new Date(latestSensorDiagnosis.createdAt))
      ) {
        return {
          id: latestImageDiagnosis.id,
          name: snapshot.name,
          issue: latestImageDiagnosis.issueLabel,
          confidence: `${Math.round(latestImageDiagnosis.confidence * 100)}%`,
          action:
            latestImageDiagnosis.recommendation ??
            "Review the uploaded image and compare it with sensor readings.",
          createdAt: latestImageDiagnosis.createdAt
        };
      }

      if (!latestSensorDiagnosis) {
        return null;
      }

      return {
        id: snapshot.id,
        name: snapshot.name,
        issue: latestSensorDiagnosis.issue,
        confidence: latestSensorDiagnosis.confidence,
        action: latestSensorDiagnosis.action,
        createdAt: latestSensorDiagnosis.createdAt
      };
    })
  );

  return diagnoses
    .filter(Boolean)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map(({ createdAt, ...diagnosis }) => diagnosis);
}
