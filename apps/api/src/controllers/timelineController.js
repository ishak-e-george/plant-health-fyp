import { getPlantById } from "../repositories/plantsRepository.js";
import { listTimelineEventsByPlantId } from "../repositories/timelineRepository.js";

export async function getPlantTimeline(req, res) {
  const plant = await getPlantById(req.params.id);

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  const events = await listTimelineEventsByPlantId(req.params.id);
  res.json(events);
}
