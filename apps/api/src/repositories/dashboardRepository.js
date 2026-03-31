import { pool } from "../db/pool.js";

const plantDashboardDefaults = {
  "Tomato Row A": {
    status: "Needs water",
    detail: "Soil moisture is currently below target for this zone.",
    diagnosis: "Moisture stress warning",
    confidence: "Seeded"
  },
  "Basil Shelf": {
    status: "Healthy",
    detail: "Conditions are currently stable while live ingestion is still pending.",
    diagnosis: "No active issue",
    confidence: "Seeded"
  },
  "Rose Pot 12": {
    status: "Check leaves",
    detail: "Current placeholder monitoring suggests a visual check is recommended.",
    diagnosis: "Leaf edge stress",
    confidence: "Seeded"
  },
  "Cucumber Bed": {
    status: "Pest risk",
    detail: "This zone is marked as higher risk in the seeded monitoring dataset.",
    diagnosis: "Pest risk",
    confidence: "Seeded"
  }
};

const fallbackTrend = [
  { day: "Mon", value: 62 },
  { day: "Tue", value: 58 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 51 },
  { day: "Fri", value: 49 },
  { day: "Sat", value: 53 },
  { day: "Sun", value: 57 }
];

const fallbackTasks = [
  {
    id: 1,
    title: "Verify PostgreSQL-backed plant records",
    time: "09:00 AM",
    detail: "Confirm all seeded plants and zones are visible in the web app."
  },
  {
    id: 2,
    title: "Prepare ESP32 ingestion payload",
    time: "11:30 AM",
    detail: "Define the final device payload shape before live sensor integration."
  },
  {
    id: 3,
    title: "Connect diagnosis flow next",
    time: "03:00 PM",
    detail: "Move the system from seeded placeholders to real diagnosis logic."
  }
];

function buildAlerts(plants) {
  return plants.slice(0, 3).map((plant, index) => {
    const defaults = plantDashboardDefaults[plant.name] ?? {
      status: "Monitoring",
      detail: "This plant is now being served from PostgreSQL.",
      diagnosis: "Pending",
      confidence: "Seeded"
    };

    return {
      id: index + 1,
      plant: plant.name,
      status: defaults.status,
      detail: defaults.detail
    };
  });
}

function buildDiagnoses(plants) {
  return plants.slice(0, 3).map((plant, index) => {
    const defaults = plantDashboardDefaults[plant.name] ?? {
      diagnosis: "Pending",
      confidence: "Seeded"
    };

    return {
      id: index + 1,
      name: plant.name,
      issue: defaults.diagnosis,
      confidence: defaults.confidence,
      action: "Follow the seeded recommendation flow until live diagnosis is implemented."
    };
  });
}

export async function getDashboardData() {
  const [plantsResult, devicesResult] = await Promise.all([
    pool.query(
      `
        select id, plant_name
        from plants
        order by created_at asc
      `
    ),
    pool.query(
      `
        select id
        from devices
        order by created_at asc
      `
    )
  ]);

  const plants = plantsResult.rows.map((row) => ({
    id: row.id,
    name: row.plant_name
  }));

  const alerts = buildAlerts(plants);
  const diagnoses = buildDiagnoses(plants);
  const healthyPlants = alerts.filter((alert) => alert.status === "Healthy").length;

  return {
    metrics: {
      sensorNodes: devicesResult.rowCount,
      trackedPlants: plantsResult.rowCount,
      openAlerts: alerts.filter((alert) => alert.status !== "Healthy").length,
      waterUsedToday: "0 L"
    },
    moistureTrend: fallbackTrend,
    tasks: fallbackTasks,
    alerts,
    diagnoses,
    healthOverview: {
      overallHealth: plants.length === 0 ? 0 : 82,
      healthyPlants,
      needAction: Math.max(plants.length - healthyPlants, 0)
    }
  };
}

export async function getDiagnoses() {
  const dashboardData = await getDashboardData();
  return dashboardData.diagnoses;
}
