import { learningItems } from "./content/catalog";
import { roadmaps } from "./content/roadmaps";

export const milestoneIds = new Set(
  roadmaps.flatMap((roadmap) => roadmap.milestones.map((milestone) => milestone.id)),
);
export const resourceIds = new Set(learningItems.map((item) => item.id));
