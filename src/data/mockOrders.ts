import type { OrderRecord } from "../domain/types";

export const mockOrders: OrderRecord[] = [
  {
    id: "order-1",
    shopName: "青禾饭团",
    dishName: "金枪鱼鸡蛋饭团",
    orderedAt: "2026-07-02T12:20:00+08:00",
    price: 24,
    stapleType: "riceBall",
    tags: ["refreshing", "notGreasy", "savory"],
    userRating: "satisfied"
  },
  {
    id: "order-2",
    shopName: "番茄小馆",
    dishName: "番茄牛肉饭",
    orderedAt: "2026-07-01T19:10:00+08:00",
    price: 36,
    stapleType: "rice",
    tags: ["tomato", "warmComfort", "comfortAfterEating"],
    userRating: "satisfied"
  },
  {
    id: "order-3",
    shopName: "轻食盒子",
    dishName: "鸡胸肉沙拉碗",
    orderedAt: "2026-06-29T12:00:00+08:00",
    price: 42,
    stapleType: "lightMeal",
    tags: ["refreshing", "notGreasy"],
    userRating: "neutral"
  }
];
