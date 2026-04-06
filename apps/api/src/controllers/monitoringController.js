import {
  getFarmZones,
  getSensorViewNodes,
  getSensors
} from "../repositories/monitoringRepository.js";

export async function listSensors(_req, res) {
  res.json(await getSensors());
}

export async function getFarmView(_req, res) {
  res.json({
    zones: await getFarmZones()
  });
}

export async function getSensorView(_req, res) {
  res.json({
    sensors: await getSensorViewNodes()
  });
}
