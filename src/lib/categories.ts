import type { Category } from "@/generated/prisma/enums";

// Display names for the four idea categories (the database stores PROJECT, EVENT, ...).
export const CATEGORY_LABELS: Record<Category, string> = {
  PROJECT: "Project",
  EVENT: "Event",
  IMPROVEMENT: "Improvement",
  OTHER: "Other",
};
