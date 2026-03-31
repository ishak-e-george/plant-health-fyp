import { pool } from "../db/pool.js";

const plantUiDefaults = {
  "Tomato Row A": {
    status: "Needs water",
    moisture: "24%",
    lastUpdated: "20 minutes ago",
    healthScore: 72,
    lastDiagnosis: "Early blight risk",
    summary:
      "Soil is drier than target and current monitoring suggests mild stress that should be checked soon.",
    metrics: {
      moisture: "24%",
      temperature: "29 C",
      humidity: "61%",
      light: "High"
    },
    careTips: [
      "Water early in the morning to reduce daytime stress.",
      "Recheck moisture after the next irrigation cycle.",
      "Inspect lower leaves for visible changes."
    ],
    activity: [
      "Zone data synced from PostgreSQL seed records",
      "Monitoring shell is now backed by live database data",
      "Waiting for real ingestion and diagnosis history"
    ]
  },
  "Basil Shelf": {
    status: "Healthy",
    moisture: "56%",
    lastUpdated: "12 minutes ago",
    healthScore: 91,
    lastDiagnosis: "No active issue",
    summary:
      "Current placeholder monitoring values suggest stable conditions while the real diagnosis pipeline is being built.",
    metrics: {
      moisture: "56%",
      temperature: "24 C",
      humidity: "58%",
      light: "Medium"
    },
    careTips: [
      "Keep the regular watering schedule.",
      "Monitor leaf color consistency.",
      "Avoid over-saturating the soil."
    ],
    activity: [
      "Zone data synced from PostgreSQL seed records",
      "Monitoring shell is now backed by live database data",
      "Waiting for real ingestion and diagnosis history"
    ]
  },
  "Rose Pot 12": {
    status: "Check leaves",
    moisture: "43%",
    lastUpdated: "45 minutes ago",
    healthScore: 78,
    lastDiagnosis: "Leaf edge stress",
    summary:
      "The plant is mostly stable, but the current placeholder monitoring state suggests that leaves should be checked during the next inspection.",
    metrics: {
      moisture: "43%",
      temperature: "26 C",
      humidity: "54%",
      light: "Direct sun"
    },
    careTips: [
      "Inspect edges of leaves for dryness or heat damage.",
      "Monitor afternoon exposure.",
      "Track changes over the next two days."
    ],
    activity: [
      "Zone data synced from PostgreSQL seed records",
      "Monitoring shell is now backed by live database data",
      "Waiting for real ingestion and diagnosis history"
    ]
  },
  "Cucumber Bed": {
    status: "Pest risk",
    moisture: "31%",
    lastUpdated: "18 minutes ago",
    healthScore: 64,
    lastDiagnosis: "Pest risk",
    summary:
      "Current placeholder values indicate a warning-level condition that should later be replaced by real fused diagnosis output.",
    metrics: {
      moisture: "31%",
      temperature: "28 C",
      humidity: "59%",
      light: "High"
    },
    careTips: [
      "Inspect leaves for visible pest activity.",
      "Check whether moisture remains below target.",
      "Prepare to compare sensor and image diagnosis once available."
    ],
    activity: [
      "Zone data synced from PostgreSQL seed records",
      "Monitoring shell is now backed by live database data",
      "Waiting for real ingestion and diagnosis history"
    ]
  }
};

function mapPlantBase(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    zoneId: row.zone_id,
    name: row.plant_name,
    species: row.species,
    variety: row.variety,
    location: row.location,
    plantedAt: row.planted_at,
    targetRanges: row.target_ranges_json,
    createdAt: row.created_at
  };
}

function mapPlantListItem(row) {
  const plant = mapPlantBase(row);
  const defaults = plantUiDefaults[plant.name] ?? {
    status: "Monitoring",
    moisture: "--",
    lastUpdated: "Just now",
    healthScore: 80,
    lastDiagnosis: "Pending"
  };

  return {
    ...plant,
    status: defaults.status,
    moisture: defaults.moisture,
    lastUpdated: defaults.lastUpdated,
    healthScore: defaults.healthScore,
    lastDiagnosis: defaults.lastDiagnosis
  };
}

function mapPlantDetail(row) {
  const plant = mapPlantBase(row);
  const defaults = plantUiDefaults[plant.name] ?? {
    status: "Monitoring",
    healthScore: 80,
    summary: "This plant is now being served from PostgreSQL while diagnosis modules are still under construction.",
    metrics: {},
    careTips: ["Connect real readings and diagnosis logic for this plant."],
    activity: ["Plant record loaded from PostgreSQL"]
  };

  return {
    id: plant.id,
    name: plant.name,
    variety: plant.variety ?? plant.species ?? "",
    location: plant.location ?? "",
    status: defaults.status,
    healthScore: defaults.healthScore,
    summary: defaults.summary,
    metrics: defaults.metrics,
    careTips: defaults.careTips,
    activity: defaults.activity
  };
}

export async function listPlants() {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
      from plants
      order by created_at desc
    `
  );

  return result.rows.map(mapPlantListItem);
}

export async function getPlantById(id) {
  const result = await pool.query(
    `
      select id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
      from plants
      where id = $1
    `,
    [id]
  );

  return mapPlantDetail(result.rows[0]);
}

export async function createPlant(payload) {
  const result = await pool.query(
    `
      insert into plants (
        user_id,
        zone_id,
        plant_name,
        species,
        variety,
        location,
        planted_at,
        target_ranges_json
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
      returning id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
    `,
    [
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.name,
      payload.species ?? null,
      payload.variety ?? null,
      payload.location ?? null,
      payload.plantedAt ?? null,
      JSON.stringify(payload.targetRanges ?? {})
    ]
  );

  return mapPlantBase(result.rows[0]);
}

export async function updatePlant(id, payload) {
  const result = await pool.query(
    `
      update plants
      set
        user_id = $2,
        zone_id = $3,
        plant_name = $4,
        species = $5,
        variety = $6,
        location = $7,
        planted_at = $8,
        target_ranges_json = $9::jsonb
      where id = $1
      returning id, user_id, zone_id, plant_name, species, variety, location, planted_at, target_ranges_json, created_at
    `,
    [
      id,
      payload.userId ?? null,
      payload.zoneId ?? null,
      payload.name,
      payload.species ?? null,
      payload.variety ?? null,
      payload.location ?? null,
      payload.plantedAt ?? null,
      JSON.stringify(payload.targetRanges ?? {})
    ]
  );

  return mapPlantBase(result.rows[0]);
}

export async function deletePlant(id) {
  const result = await pool.query("delete from plants where id = $1 returning id", [id]);
  return result.rowCount > 0;
}
