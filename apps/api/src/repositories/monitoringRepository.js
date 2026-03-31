import { pool } from "../db/pool.js";
import { listPlantMonitoringSnapshots } from "./plantMonitoringRepository.js";
import { listLatestDeviceReadings } from "./readingsRepository.js";

const zoneDefaults = {
  "Tomato Row A": { pest: "Medium" },
  "Basil Shelf": { pest: "Low" },
  "Rose Pot 12": { pest: "Low" },
  "Cucumber Bed": { pest: "High" }
};

const deviceDefaults = {
  "Zone A Moisture": { reading: "--", state: "Good", offset: [-0.2, 0.5, -1] },
  "Zone B Moisture": { reading: "--", state: "Low", offset: [0, 0.5, 0.1] },
  "Air Temperature": { reading: "--", state: "Warm", offset: [2, 0.5, 0.8] },
  "Tank Level": { reading: "--", state: "Refill soon", offset: [-0.8, 0.5, 1.6] }
};

function buildDeviceReading(row, defaults) {
  if (row.device_type === "moisture" && row.moisture !== null) {
    return `${Number(row.moisture)}%`;
  }

  if (row.device_type === "temperature" && row.temperature !== null) {
    return `${Number(row.temperature)} C`;
  }

  if (row.device_type === "tank" && row.moisture !== null) {
    return `${Number(row.moisture)}%`;
  }

  return defaults.reading;
}

function buildDeviceState(row, defaults) {
  if (row.device_type === "moisture" && row.moisture !== null) {
    return Number(row.moisture) < 30 ? "Low" : "Good";
  }

  if (row.device_type === "temperature" && row.temperature !== null) {
    return Number(row.temperature) >= 28 ? "Warm" : "Good";
  }

  if (row.device_type === "tank" && row.moisture !== null) {
    return Number(row.moisture) < 25 ? "Refill soon" : "Good";
  }

  return defaults.state;
}

export async function getSensors() {
  const rows = await listLatestDeviceReadings();

  return rows.map((row, index) => {
    const defaults = deviceDefaults[row.device_name] ?? {
      reading: "--",
      state: row.device_type,
      offset: [index, 0.5, 0]
    };

    return {
      id: row.device_id,
      name: row.device_name,
      reading: buildDeviceReading(row, defaults),
      state: buildDeviceState(row, defaults)
    };
  });
}

export async function getFarmZones() {
  const [zonesResult, snapshots] = await Promise.all([
    pool.query(
      `
        select
          z.id,
          z.name,
          z.position_x,
          z.position_y,
          z.position_z,
          z.color
        from zones z
        order by z.created_at asc
      `
    ),
    listPlantMonitoringSnapshots()
  ]);

  const snapshotsByZoneId = new Map(snapshots.map((snapshot) => [snapshot.zoneId, snapshot]));

  return zonesResult.rows.map((row) => {
    const snapshot = snapshotsByZoneId.get(row.id);
    const defaults = zoneDefaults[row.name] ?? { pest: "Unknown" };

    return {
      id: row.id,
      plantId: snapshot?.id ?? null,
      name: row.name,
      position: [Number(row.position_x), Number(row.position_y), Number(row.position_z)],
      color: row.color,
      health: snapshot?.healthScore ?? 80,
      moisture: snapshot?.moistureDisplay ?? "--",
      pest: defaults.pest,
      status: snapshot?.status ?? "Monitoring"
    };
  });
}

export async function getSensorViewNodes() {
  const [devicesResult, latestReadings] = await Promise.all([
    pool.query(
      `
        select
          d.id,
          d.device_name,
          d.device_type,
          z.position_x,
          z.position_y,
          z.position_z
        from devices d
        left join zones z on z.id = d.zone_id
        order by d.created_at asc
      `
    ),
    listLatestDeviceReadings()
  ]);

  const latestByDeviceId = new Map(latestReadings.map((row) => [row.device_id, row]));

  return devicesResult.rows.map((row, index) => {
    const defaults = deviceDefaults[row.device_name] ?? {
      reading: "--",
      state: row.device_type,
      offset: [index, 0.5, 0]
    };
    const latest = latestByDeviceId.get(row.id) ?? row;

    const baseX = row.position_x === null ? 0 : Number(row.position_x);
    const baseY = row.position_y === null ? 0 : Number(row.position_y);
    const baseZ = row.position_z === null ? 0 : Number(row.position_z);

    return {
      id: row.id,
      name: row.device_name,
      reading: buildDeviceReading(latest, defaults),
      state: buildDeviceState(latest, defaults),
      position: [
        baseX + defaults.offset[0],
        baseY + defaults.offset[1],
        baseZ + defaults.offset[2]
      ]
    };
  });
}
