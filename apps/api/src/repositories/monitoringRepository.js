import { pool } from "../db/pool.js";
import { listLatestDeviceReadings } from "./readingsRepository.js";

const zoneDefaults = {
  "Tomato Row A": { health: 72, moisture: "24%", pest: "Medium", status: "Needs water" },
  "Basil Shelf": { health: 91, moisture: "56%", pest: "Low", status: "Healthy" },
  "Rose Pot 12": { health: 78, moisture: "43%", pest: "Low", status: "Check leaves" },
  "Cucumber Bed": { health: 64, moisture: "31%", pest: "High", status: "Pest risk" }
};

const deviceDefaults = {
  "Zone A Moisture": { reading: "41%", state: "Good", offset: [-0.2, 0.5, -1] },
  "Zone B Moisture": { reading: "24%", state: "Low", offset: [0, 0.5, 0.1] },
  "Air Temperature": { reading: "29 C", state: "Warm", offset: [2, 0.5, 0.8] },
  "Tank Level": { reading: "18%", state: "Refill soon", offset: [-0.8, 0.5, 1.6] }
};

export async function getSensors() {
  const rows = await listLatestDeviceReadings();

  return rows.map((row, index) => {
    const defaults = deviceDefaults[row.device_name] ?? {
      reading: "--",
      state: row.device_type,
      offset: [index, 0.5, 0]
    };

    const reading =
      row.device_type === "moisture" && row.moisture !== null
        ? `${Number(row.moisture)}%`
        : row.device_type === "temperature" && row.temperature !== null
          ? `${Number(row.temperature)} C`
          : row.device_type === "tank" && row.moisture !== null
            ? `${Number(row.moisture)}%`
            : defaults.reading;

    const state =
      row.device_type === "moisture" && row.moisture !== null
        ? Number(row.moisture) < 30
          ? "Low"
          : "Good"
        : row.device_type === "temperature" && row.temperature !== null
          ? Number(row.temperature) >= 28
            ? "Warm"
            : "Good"
          : defaults.state;

    return {
      id: row.device_id,
      name: row.device_name,
      reading,
      state
    };
  });
}

export async function getFarmZones() {
  const result = await pool.query(
    `
      select
        z.id,
        z.name,
        z.position_x,
        z.position_y,
        z.position_z,
        z.color,
        p.id as plant_id
      from zones z
      left join plants p on p.zone_id = z.id
      order by z.created_at asc
    `
  );

  return result.rows.map((row) => {
    const defaults = zoneDefaults[row.name] ?? {
      health: 80,
      moisture: "--",
      pest: "Unknown",
      status: "Monitoring"
    };

    return {
      id: row.id,
      plantId: row.plant_id,
      name: row.name,
      position: [
        Number(row.position_x),
        Number(row.position_y),
        Number(row.position_z)
      ],
      color: row.color,
      health: defaults.health,
      moisture: defaults.moisture,
      pest: defaults.pest,
      status: defaults.status
    };
  });
}

export async function getSensorViewNodes() {
  const result = await pool.query(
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
  );

  return result.rows.map((row, index) => {
    const defaults = deviceDefaults[row.device_name] ?? {
      reading: "--",
      state: row.device_type,
      offset: [index, 0.5, 0]
    };

    const baseX = row.position_x === null ? 0 : Number(row.position_x);
    const baseY = row.position_y === null ? 0 : Number(row.position_y);
    const baseZ = row.position_z === null ? 0 : Number(row.position_z);

    return {
      id: row.id,
      name: row.device_name,
      reading: defaults.reading,
      state: defaults.state,
      position: [
        baseX + defaults.offset[0],
        baseY + defaults.offset[1],
        baseZ + defaults.offset[2]
      ]
    };
  });
}
