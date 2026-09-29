import type { DeliveryPlatformAdapter } from "./platformAdapter";
import type { ConnectionResult, PlatformOrderRecord } from "./types";

export class MockPlatformAdapter implements DeliveryPlatformAdapter {
  platform = "mock" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: true,
      mode: "mock",
      message: "当前使用 mock 外卖数据。"
    };
  }

  async fetchRecentOrders(params: { userId: string; limit?: number }): Promise<PlatformOrderRecord[]> {
    const orders = buildMockOrders(params.userId);
    return typeof params.limit === "number" ? orders.slice(0, params.limit) : orders;
  }
}

function buildMockOrders(userId: string): PlatformOrderRecord[] {
  const importedAt = new Date().toISOString();
  return [
    mock(userId, "meituan", "番茄研究所", "番茄牛肉轻食饭", 33, "rice", ["tomato", "sweetSour", "notGreasy"], "satisfied", importedAt, -1),
    mock(userId, "eleme", "清爽饭团社", "鸡蛋金枪鱼饭团 + 冰柠茶", 26, "riceBall", ["refreshing", "notGreasy"], "satisfied", importedAt, -2),
    mock(userId, "meituan", "轻食盒子", "鸡胸肉沙拉碗", 42, "lightMeal", ["refreshing"], "neutral", importedAt, -4),
    mock(userId, "eleme", "街口炸鸡", "炸鸡拼盘", 48, "other", ["heavyOil"], "unsatisfied", importedAt, -5),
    mock(userId, "mock", "小份轻餐", "小份鸡肉藜麦碗", 46, "lightMeal", ["notGreasy"], "neutral", importedAt, -7),
    mock(userId, "meituan", "稳稳盖饭", "照烧鸡腿盖饭", 31, "rice", ["savory"], "satisfied", importedAt, -9),
    mock(userId, "eleme", "暖胃米线", "番茄米线", 29, "riceNoodle", ["tomato", "warmComfort"], "satisfied", importedAt, -11),
    mock(userId, "mock", "城市卷饼", "牛油果鸡肉卷", 33, "wrap", ["refreshing", "notGreasy"], "noFeedback", importedAt, -13)
  ];
}

function mock(
  userId: string,
  platform: PlatformOrderRecord["platform"],
  shopName: string,
  dishName: string,
  price: number,
  category: string,
  tags: string[],
  userFeedback: PlatformOrderRecord["userFeedback"],
  importedAt: string,
  dayOffset: number
): PlatformOrderRecord {
  const orderedAt = new Date(Date.now() + dayOffset * 24 * 60 * 60 * 1000).toISOString();
  return {
    id: `mock-${shopName}-${dishName}-${orderedAt}`,
    userId,
    platform,
    shopName,
    dishName,
    price,
    orderedAt,
    category,
    tags,
    userFeedback,
    rawSource: "mock",
    importedAt
  };
}
