import { getPlantById } from "../repositories/plantsRepository.js";
import { listTimelineEventsByPlantId } from "../repositories/timelineRepository.js";
import { notFound, requireUuid } from "../utils/http.js";

export async function getPlantTimeline(req, res) {
  const plantId = requireUuid(req.params.id, "plant id");
  const plant = await getPlantById(plantId);

  if (!plant) {
    throw notFound("Plant not found.");
  }

  const events = await listTimelineEventsByPlantId(plantId);
  res.json(events);
}
