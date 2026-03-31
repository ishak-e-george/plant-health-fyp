import { createAlert } from "../repositories/alertsRepository.js";
import { createTimelineEvent } from "../repositories/timelineRepository.js";

export async function logTimelineEvent(plantId, eventType, payload) {
  if (!plantId) {
    return null;
  }

  return createTimelineEvent({
    plantId,
    eventType,
    payload
  });
}

export async function createAlertIfNeeded({ plantId, alertType, severity, message }) {
  if (!plantId || !severity || severity === "healthy") {
    return null;
  }

  return createAlert({
    plantId,
    alertType,
    severity,
    message
  });
}
