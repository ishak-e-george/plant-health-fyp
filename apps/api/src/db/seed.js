import { pool } from "./pool.js";

const zones = [
  {
    name: "Tomato Row A",
    locationLabel: "Greenhouse 1",
    position: [-3.4, 0.35, -1.8],
    width: 2.2,
    depth: 1.5,
    color: "#d8a85a"
  },
  {
    name: "Basil Shelf",
    locationLabel: "Indoor Rack",
    position: [0, 0.35, -1.2],
    width: 2.2,
    depth: 1.5,
    color: "#6b9d62"
  },
  {
    name: "Rose Pot 12",
    locationLabel: "Front Yard",
    position: [3.2, 0.35, -1.7],
    width: 2.2,
    depth: 1.5,
    color: "#c88c75"
  },
  {
    name: "Cucumber Bed",
    locationLabel: "Greenhouse 1",
    position: [-1.6, 0.35, 1.8],
    width: 2.2,
    depth: 1.5,
    color: "#d67f57"
  }
];

const plants = [
  {
    zoneName: "Tomato Row A",
    plantName: "Tomato Row A",
    species: "Tomato",
    variety: "Cherry Tomato",
    location: "Greenhouse 1"
  },
  {
    zoneName: "Basil Shelf",
    plantName: "Basil Shelf",
    species: "Basil",
    variety: "Sweet Basil",
    location: "Indoor Rack"
  },
  {
    zoneName: "Rose Pot 12",
    plantName: "Rose Pot 12",
    species: "Rose",
    variety: "Mini Rose",
    location: "Front Yard"
  },
  {
    zoneName: "Cucumber Bed",
    plantName: "Cucumber Bed",
    species: "Cucumber",
    variety: "Marketmore",
    location: "Greenhouse 1"
  }
];

const devices = [
  {
    zoneName: "Tomato Row A",
    plantName: "Tomato Row A",
    deviceName: "Zone A Moisture",
    espIdentifier: "sensor-a",
    deviceType: "moisture"
  },
  {
    zoneName: "Rose Pot 12",
    plantName: "Rose Pot 12",
    deviceName: "Zone B Moisture",
    espIdentifier: "sensor-b",
    deviceType: "moisture"
  },
  {
    zoneName: "Cucumber Bed",
    plantName: "Cucumber Bed",
    deviceName: "Air Temperature",
    espIdentifier: "sensor-c",
    deviceType: "temperature"
  },
  {
    zoneName: "Basil Shelf",
    plantName: "Basil Shelf",
    deviceName: "Tank Level",
    espIdentifier: "sensor-d",
    deviceType: "tank"
  }
];

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query("begin");

    await client.query("delete from sensor_readings");
    await client.query("delete from devices");
    await client.query("delete from plants");
    await client.query("delete from zones");

    const zoneMap = new Map();

    for (const zone of zones) {
      const result = await client.query(
        `
          insert into zones (name, location_label, position_x, position_y, position_z, width, depth, color)
          values ($1, $2, $3, $4, $5, $6, $7, $8)
          returning id, name
        `,
        [
          zone.name,
          zone.locationLabel,
          zone.position[0],
          zone.position[1],
          zone.position[2],
          zone.width,
          zone.depth,
          zone.color
        ]
      );

      zoneMap.set(result.rows[0].name, result.rows[0].id);
    }

    const plantMap = new Map();

    for (const plant of plants) {
      const result = await client.query(
        `
          insert into plants (zone_id, plant_name, species, variety, location, target_ranges_json)
          values ($1, $2, $3, $4, $5, '{}'::jsonb)
          returning id, plant_name
        `,
        [
          zoneMap.get(plant.zoneName),
          plant.plantName,
          plant.species,
          plant.variety,
          plant.location
        ]
      );

      plantMap.set(result.rows[0].plant_name, result.rows[0].id);
    }

    for (const device of devices) {
      await client.query(
        `
          insert into devices (zone_id, plant_id, device_name, esp_identifier, device_type)
          values ($1, $2, $3, $4, $5)
        `,
        [
          zoneMap.get(device.zoneName),
          plantMap.get(device.plantName),
          device.deviceName,
          device.espIdentifier,
          device.deviceType
        ]
      );
    }

    await client.query("commit");
    console.log("Seed data inserted successfully.");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase().catch(async (error) => {
  console.error("Failed to seed database.");
  console.error(error);
  await pool.end();
  process.exit(1);
});
