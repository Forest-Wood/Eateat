import type { UserProfile } from "./types";

export const defaultUserProfile: UserProfile = {
  id: "local-user",
  budgetMin: 20,
  budgetMax: 50,
  budgetDescription: "20-50 元",
  spiceTolerance: "none",
  bannedFoodNames: ["螺蛳粉", "咸豆腐脑", "豆汁"],
  bannedKeywords: [
    "麻辣",
    "香辣",
    "爆辣",
    "川味",
    "湘菜",
    "辣子",
    "剁椒",
    "酸辣",
    "火锅",
    "冒菜",
    "麻辣烫"
  ],
  preferredStapleRanking: ["riceBall", "sandwich", "lightMeal", "rice", "wrap", "other"],
  preferredTasteTags: ["refreshing", "notGreasy", "sweetSour", "tomato", "comfortAfterEating"],
  privacy: {
    readOnly: true,
    requireConfirmBeforeRead: true,
    requireReviewBeforeUpload: true,
    keepLocalUploadLog: true
  }
};
