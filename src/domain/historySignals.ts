import type { FoodCandidate, OrderRecord } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export function getHistorySignals(candidate: FoodCandidate, orders: OrderRecord[], now: number) {
  const validOrders = orders.filter((order) => {
    const timestamp = Date.parse(order.orderedAt);
    return Number.isFinite(timestamp) && timestamp <= now;
  }).sort((a, b) => Date.parse(b.orderedAt) - Date.parse(a.orderedAt));
  const matching = validOrders.filter((order) =>
    order.shopName.trim() === candidate.shopName.trim() && order.dishName.trim() === candidate.dishName.trim()
  );
  // Use the latest explicit opinion, rather than adding weights for duplicate records.
  const latestFeedback = matching.find((order) => order.userRating);
  const recent = validOrders.filter((order) => now - Date.parse(order.orderedAt) <= 7 * DAY);
  const recentlyChosen = matching.some((order) => now - Date.parse(order.orderedAt) <= 7 * DAY);
  const recentSimilar = recent.some((order) => order.stapleType !== "other" && order.stapleType === candidate.stapleType);
  let adjustment = recentlyChosen ? -8 : recentSimilar ? -4 : 0;
  const reasons: string[] = [];

  if (latestFeedback?.userRating === "satisfied") {
    adjustment += 18;
    reasons.push("你对这家店的这道菜最近一次反馈是满意");
  } else if (latestFeedback?.userRating === "unsatisfied") {
    adjustment -= 30;
    reasons.push("你对这道菜最近一次反馈是不满意，已降低推荐优先级");
  } else if (latestFeedback?.userRating === "neutral") {
    reasons.push("你对这道菜最近一次反馈是一般，本次不额外加分");
  }
  if (recentlyChosen) reasons.push("近 7 天记录中有这道菜，本次降低重复推荐优先级");
  return { adjustment, isNewToUser: matching.length === 0, reasons };
}
