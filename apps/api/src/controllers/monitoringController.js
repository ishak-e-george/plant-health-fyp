import {
  getFarmZones,
  getSensorViewNodes,
  getSensors
} from "../repositories/monitoringRepository.js";

export function listSensors(_req, res) {
  res.json(getSensors());
}

export function getFarmView(_req, res) {
  res.json({
    zones: getFarmZones()
  });
}

export function getSensorView(_req, res) {
  res.json({
    sensors: getSensorViewNodes()
  });
}
