import type { PlatformOrderRecord } from "../integrations/types";
import { platformOrderToOrderRecord } from "../integrations/orderTransform";
import type { MealChoiceHistory, OrderRecord } from "../domain/types";

type HistoryInput = {
  userId: string;
  allowReadHistory: boolean;
  importedOrders: PlatformOrderRecord[];
  choiceHistory: MealChoiceHistory[];
};

/** Only opted-in, account-owned records are eligible. A choice alone is not a meal. */
export function buildRecommendationHistory(input: HistoryInput) {
  if (!input.allowReadHistory) return { orders: [], importedOrderCount: 0, feedbackCount: 0 };

  const importedOrders = input.importedOrders
    .filter((order) => order.userId === input.userId && order.platform !== "mock" && order.rawSource !== "mock")
    .map(platformOrderToOrderRecord);
  const feedbackOrders: OrderRecord[] = input.choiceHistory
    .filter((record) => record.userId === input.userId &&
      ["satisfied", "neutral", "unsatisfied"].includes(record.feedbackRating ?? ""))
    .map((record) => ({
      id: `feedback:${record.id}`,
      candidateId: record.candidateId,
      shopName: record.shopName,
      dishName: record.dishName,
      orderedAt: record.selectedAt,
      price: record.price,
      stapleType: record.stapleType ?? "other",
      tags: record.tasteTags ?? [],
      userRating: record.feedbackRating === "noFeedback" ? undefined : record.feedbackRating
    }));

  return {
    orders: [...feedbackOrders, ...importedOrders],
    importedOrderCount: importedOrders.length,
    feedbackCount: feedbackOrders.length
  };
}
