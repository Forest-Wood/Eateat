import type { OrderRecord, StapleType, TasteTag } from "../domain/types";
import type { PlatformOrderRecord } from "./types";

export function platformOrderToOrderRecord(order: PlatformOrderRecord): OrderRecord {
  return {
    id: order.id,
    shopName: order.shopName,
    dishName: order.dishName,
    orderedAt: order.orderedAt,
    price: order.price,
    stapleType: mapCategoryToStapleType(order.category),
    tags: mapTagsToTasteTags(order.tags),
    userRating: mapFeedbackToUserRating(order.userFeedback)
  };
}

function mapCategoryToStapleType(category?: string): StapleType {
  if (category === "rice") return "rice";
  if (category === "noodle") return "noodle";
  if (category === "riceNoodle" || category === "粉") return "riceNoodle";
  if (category === "wrap") return "wrap";
  if (category === "lightMeal") return "lightMeal";
  if (category === "sandwich") return "sandwich";
  if (category === "riceBall") return "riceBall";
  return "other";
}

function mapTagsToTasteTags(tags: string[]): TasteTag[] {
  const allowed = new Set<TasteTag>([
    "refreshing",
    "notGreasy",
    "sweetSour",
    "savory",
    "tomato",
    "milky",
    "warmComfort",
    "comfortAfterEating",
    "spicy",
    "heavyOil"
  ]);
  return tags.filter((tag): tag is TasteTag => allowed.has(tag as TasteTag));
}

function mapFeedbackToUserRating(
  feedback?: PlatformOrderRecord["userFeedback"]
): "satisfied" | "neutral" | "unsatisfied" | undefined {
  if (feedback === "satisfied" || feedback === "neutral" || feedback === "unsatisfied") return feedback;
  return undefined;
}
