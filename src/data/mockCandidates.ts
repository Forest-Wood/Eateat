import type { FoodCandidate } from "../domain/types";

export const mockCandidates: FoodCandidate[] = [
  {
    id: "c1",
    shopName: "青禾饭团所",
    dishName: "鸡蛋金枪鱼饭团 + 冰柠茶",
    imageUrl: "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=800&q=80",
    price: 26,
    stapleType: "riceBall",
    tasteTags: ["refreshing", "notGreasy", "savory", "comfortAfterEating"],
    supportsNoSpicyNote: true,
    isNewToUser: false,
    reviewSummary: {
      positiveSnippets: ["饭团清爽，米饭软硬合适", "包装干净，送到还是完整的"],
      neutralSnippets: ["饮品冰块偏多"],
      negativeSnippets: ["偶尔海苔有点软"],
      riskKeywords: [],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true,
      hasLicenseOrKitchenEvidence: true
    }
  },
  {
    id: "c2",
    shopName: "麦田三明治",
    dishName: "鸡蛋火腿三明治",
    imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
    price: 22,
    stapleType: "sandwich",
    tasteTags: ["refreshing", "notGreasy", "savory"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["现做感明显，面包不干", "适合没胃口时垫一下"],
      neutralSnippets: ["份量不算大"],
      negativeSnippets: ["高峰期配送略慢"],
      riskKeywords: ["份量少"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c3",
    shopName: "番茄日常饭",
    dishName: "番茄牛肉轻食饭",
    imageUrl: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    price: 38,
    stapleType: "rice",
    tasteTags: ["tomato", "sweetSour", "warmComfort", "comfortAfterEating"],
    supportsNoSpicyNote: true,
    isNewToUser: false,
    reviewSummary: {
      positiveSnippets: ["番茄味足，不辣也有味道", "牛肉量稳定"],
      neutralSnippets: ["汤汁偏多，介意的人要备注"],
      negativeSnippets: ["有用户说米饭略软"],
      riskKeywords: [],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true,
      hasLicenseOrKitchenEvidence: true
    }
  },
  {
    id: "c4",
    shopName: "清爽酸甜饭",
    dishName: "菠萝咕咾鸡饭",
    imageUrl: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
    price: 34,
    stapleType: "rice",
    tasteTags: ["sweetSour", "savory", "comfortAfterEating"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["酸甜口很开胃", "没有辣味，油感可接受"],
      neutralSnippets: ["鸡肉外壳偶尔偏软"],
      negativeSnippets: ["图片里的菠萝比实物多"],
      riskKeywords: ["图文不符"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c5",
    shopName: "稳稳盖饭",
    dishName: "照烧鸡腿盖饭",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    price: 31,
    stapleType: "rice",
    tasteTags: ["savory", "warmComfort"],
    supportsNoSpicyNote: true,
    isNewToUser: false,
    reviewSummary: {
      positiveSnippets: ["味道稳定，适合不想冒险", "价格和份量比较平衡"],
      neutralSnippets: ["酱汁稍甜"],
      negativeSnippets: ["有人反馈鸡皮略油"],
      riskKeywords: ["偏油"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c6",
    shopName: "麻辣香锅小站",
    dishName: "麻辣香锅",
    imageUrl: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    price: 45,
    stapleType: "other",
    tasteTags: ["spicy", "heavyOil"],
    supportsNoSpicyNote: false,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["味道重，适合能吃辣的人"],
      neutralSnippets: [],
      negativeSnippets: ["辣度很高"],
      riskKeywords: ["麻辣", "香辣"],
      templatedPraiseSuspected: false
    }
  },
  {
    id: "c7",
    shopName: "川味牛肉饭",
    dishName: "川味牛肉饭",
    imageUrl: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80",
    price: 39,
    stapleType: "rice",
    tasteTags: ["spicy", "savory"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["备注不辣后整体可接受"],
      neutralSnippets: ["默认口味偏辣，需要明确备注"],
      negativeSnippets: ["偶尔有辣椒残留"],
      riskKeywords: ["川味"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c8",
    shopName: "香辣鸡腿饭",
    dishName: "香辣鸡腿饭",
    imageUrl: "https://images.unsplash.com/photo-1598515214146-dab39da1243d?auto=format&fit=crop&w=800&q=80",
    price: 32,
    stapleType: "rice",
    tasteTags: ["spicy", "heavyOil"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["鸡腿大"],
      neutralSnippets: [],
      negativeSnippets: ["备注不辣还是辣", "不能吃辣别点"],
      riskKeywords: ["备注不辣还是辣"],
      templatedPraiseSuspected: false
    }
  },
  {
    id: "c9",
    shopName: "街口炸鸡",
    dishName: "炸鸡拼盘",
    imageUrl: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
    price: 48,
    stapleType: "other",
    tasteTags: ["heavyOil", "savory"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["刚出锅很香"],
      neutralSnippets: ["油感比较明显"],
      negativeSnippets: ["吃完拉肚子", "食材不新鲜", "包装脏"],
      riskKeywords: ["拉肚子", "不新鲜", "包装脏"],
      templatedPraiseSuspected: false
    }
  },
  {
    id: "c10",
    shopName: "暖胃米线",
    dishName: "番茄米线",
    imageUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    price: 29,
    stapleType: "riceNoodle",
    tasteTags: ["tomato", "warmComfort"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["汤底温和不辣", "适合想吃热乎的"],
      neutralSnippets: ["店铺没有后厨照片"],
      negativeSnippets: ["证照信息展示不明显"],
      riskKeywords: ["卫生信息不足"],
      templatedPraiseSuspected: false
    }
  },
  {
    id: "c11",
    shopName: "图图便当",
    dishName: "牛肉蔬菜便当",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    price: 41,
    stapleType: "rice",
    tasteTags: ["savory", "notGreasy"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["蔬菜量还可以"],
      neutralSnippets: ["口味比较淡"],
      negativeSnippets: ["图文不符，实物肉少很多"],
      riskKeywords: ["图文不符"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c12",
    shopName: "小份轻餐",
    dishName: "小份鸡肉藜麦碗",
    imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    price: 46,
    stapleType: "lightMeal",
    tasteTags: ["refreshing", "notGreasy"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["吃完负担小", "食材看起来清楚"],
      neutralSnippets: ["价格偏高"],
      negativeSnippets: ["份量少，男生可能不够"],
      riskKeywords: ["份量少"],
      templatedPraiseSuspected: true,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c13",
    shopName: "城市卷饼",
    dishName: "牛油果鸡肉卷",
    imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
    price: 33,
    stapleType: "wrap",
    tasteTags: ["refreshing", "notGreasy", "savory"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["蔬菜新鲜，卷得紧实", "适合想吃轻一点"],
      neutralSnippets: ["酱料偏少"],
      negativeSnippets: ["配送久了饼皮会软"],
      riskKeywords: ["配送慢"],
      templatedPraiseSuspected: false,
      hasHygieneEvidence: true
    }
  },
  {
    id: "c14",
    shopName: "古早味豆汁铺",
    dishName: "豆汁套餐",
    imageUrl: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80",
    price: 21,
    stapleType: "other",
    tasteTags: ["savory"],
    supportsNoSpicyNote: true,
    isNewToUser: true,
    reviewSummary: {
      positiveSnippets: ["老北京口味"],
      neutralSnippets: [],
      negativeSnippets: ["味道非常特殊"],
      riskKeywords: [],
      templatedPraiseSuspected: false
    }
  }
];
