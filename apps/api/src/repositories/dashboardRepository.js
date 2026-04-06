import { pool } from "../db/pool.js";
import { countUnreadAlerts, listUnreadAlerts } from "./alertsRepository.js";
import { listPlantMonitoringSnapshots } from "./plantMonitoringRepository.js";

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

function buildMoistureTrend(rows) {
  return rows.map((row) => ({
    day: new Date(row.day).toLocaleDateString(undefined, { weekday: "short" }),
    value: Math.max(0, Math.min(100, Math.round(Number(row.moisture_average))))
  }));
}

export async function getDashboardData() {
  const [snapshots, devicesResult, unreadAlerts, unreadAlertCount, moistureTrendResult] = await Promise.all([
    listPlantMonitoringSnapshots(),
    pool.query(
      `
        select id
        from devices
      `
    ),
    listUnreadAlerts(10),
    countUnreadAlerts(),
    pool.query(
      `
        select
          date_trunc('day', reading_time) as day,
          avg(moisture) as moisture_average
        from sensor_readings
        where moisture is not null
          and reading_time >= now() - interval '7 days'
        group by 1
        order by 1 asc
      `
    )
  ]);

  const alerts = buildAlerts(unreadAlerts);
  const diagnoses = buildDiagnoses(snapshots);
  const healthOverview = buildHealthOverview(snapshots);
  const moistureTrend = buildMoistureTrend(moistureTrendResult.rows);

  return {
    metrics: {
      sensorNodes: devicesResult.rowCount,
      trackedPlants: snapshots.length,
      openAlerts: unreadAlertCount,
      waterUsedToday: "Not tracked yet"
    },
    moistureTrend,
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
