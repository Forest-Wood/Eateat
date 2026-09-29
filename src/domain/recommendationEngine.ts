import type {
  FoodCandidate,
  RecommendationInput,
  RecommendationResult,
  RankedCandidate,
  RejectionReason,
  RiskTag,
  TasteTag
} from "./types";
import { buildRiskTags, getHardFilterReason, riskPenalty } from "./riskRules";

const moodTasteMap: Record<string, TasteTag[]> = {
  lowAppetite: ["refreshing", "notGreasy", "sweetSour", "tomato"],
  canEatButNoIdea: ["comfortAfterEating", "savory", "tomato"],
  refreshingComfort: ["refreshing", "notGreasy", "sweetSour", "comfortAfterEating"],
  safeAndFamiliar: ["warmComfort", "comfortAfterEating", "savory", "tomato"]
};

const rejectionPenalty: Record<RejectionReason, (candidate: FoodCandidate, riskTags: RiskTag[]) => number> = {
  tooExpensive: (candidate) => (candidate.price > 35 ? 28 : 0),
  looksGreasy: (candidate) => (candidate.tasteTags.includes("heavyOil") ? 34 : 0),
  lowAppetite: (candidate) => (candidate.tasteTags.includes("heavyOil") || candidate.stapleType === "other" ? 30 : 0),
  tooSimilar: (candidate) => (candidate.isNewToUser ? -8 : 20),
  dislikeShop: () => 0,
  hygieneConcern: (_candidate, riskTags) =>
    riskTags.some((tag) => tag.type === "hygiene" && tag.level !== "low") ? 36 : -6,
  spicyConcern: (_candidate, riskTags) => (riskTags.some((tag) => tag.type === "spicy" && tag.level !== "low") ? 40 : 0),
  badImage: (_candidate, riskTags) => (riskTags.some((tag) => tag.type === "photoMismatch") ? 30 : 0)
};

export function getRecommendations(input: RecommendationInput): RecommendationResult {
  const debugSummary: string[] = [];
  const rejectedByHardFilter: string[] = [];

  const ranked = input.candidates
    .map((candidate) => {
      const hardFilterReason = getHardFilterReason(candidate, input.profile);
      if (hardFilterReason) {
        rejectedByHardFilter.push(`${candidate.dishName}：${hardFilterReason}`);
        return null;
      }

      const riskTags = buildRiskTags(candidate, input.profile);
      const score = scoreCandidate(candidate, riskTags, input);
      return {
        ...candidate,
        score,
        riskTags,
        reasons: buildReasons(candidate, input, riskTags)
      };
    })
    .filter((candidate): candidate is RankedCandidate => candidate !== null)
    .sort((a, b) => b.score - a.score);

  debugSummary.push(`硬过滤排除 ${rejectedByHardFilter.length} 个候选`);
  debugSummary.push(...rejectedByHardFilter.slice(0, 5));
  debugSummary.push(`本次返回 ${Math.min(3, ranked.length)} 个候选，候选池剩余 ${ranked.length} 个`);

  return {
    candidates: ranked.slice(0, 3),
    debugSummary
  };
}

function scoreCandidate(
  candidate: FoodCandidate,
  riskTags: RiskTag[],
  input: RecommendationInput
): number {
  let score = 50;

  const moodTasteTags = moodTasteMap[input.mood] ?? [];
  score += candidate.tasteTags.filter((tag) => moodTasteTags.includes(tag)).length * 12;
  score += candidate.tasteTags.filter((tag) => input.profile.preferredTasteTags.includes(tag)).length * 8;

  const stapleRank = input.profile.preferredStapleRanking.indexOf(candidate.stapleType);
  if (stapleRank >= 0) score += Math.max(0, 12 - stapleRank * 2);

  if (candidate.price >= input.profile.budgetMin && candidate.price <= input.profile.budgetMax) score += 16;
  else score -= 18;

  if (candidate.reviewSummary.hasHygieneEvidence || candidate.reviewSummary.hasLicenseOrKitchenEvidence) score += 10;
  if (candidate.isNewToUser) score += 5;

  if (input.mood === "lowAppetite") {
    if (["riceBall", "sandwich", "lightMeal", "wrap"].includes(candidate.stapleType)) score += 22;
    if (candidate.tasteTags.includes("heavyOil")) score -= 36;
  }

  if (input.appetiteDetail === "coldDrinkWithSimpleStaple" && candidate.dishName.includes("冰")) score += 12;
  if (input.appetiteDetail === "smallLightMeal" && ["riceBall", "sandwich", "lightMeal"].includes(candidate.stapleType)) {
    score += 12;
  }
  if (input.appetiteDetail === "normalButNotGreasy" && candidate.tasteTags.includes("notGreasy")) score += 12;

  const recentSimilar = input.recentOrders.some(
    (order) => order.stapleType === candidate.stapleType || order.tags.some((tag) => candidate.tasteTags.includes(tag))
  );
  if (recentSimilar) score -= 8;
  if (input.recentOrders.some((order) => order.userRating === "satisfied" && order.stapleType === candidate.stapleType)) {
    score += 9;
  }

  score -= riskPenalty(riskTags);
  if (candidate.reviewSummary.templatedPraiseSuspected) score -= 8;

  const rejectionContext = input.rejectionContext;
  if (rejectionContext) {
    if (rejectionContext.excludedCandidateIds.includes(candidate.id)) score -= 120;
    if (rejectionContext.rejectedShopNames.includes(candidate.shopName)) score -= 80;
    if (
      rejectionContext.rejectionReasons.includes("spicyConcern") &&
      riskTags.some((tag) => tag.type === "spicy" && tag.level !== "low")
    ) {
      score -= 140;
    }
    if (
      rejectionContext.rejectionReasons.includes("hygieneConcern") &&
      riskTags.some((tag) => tag.type === "hygiene" && tag.level !== "low")
    ) {
      score -= 55;
    }
    if (rejectionContext.rejectionReasons.includes("tooExpensive") && candidate.price > input.profile.budgetMin + 15) {
      score -= 32;
    }
    for (const reason of rejectionContext.rejectionReasons) {
      score -= rejectionPenalty[reason](candidate, riskTags);
    }
    if (rejectionContext.refreshCount > 0 && candidate.isNewToUser) score += Math.min(18, rejectionContext.refreshCount * 6);
  }

  if (input.scenario === "delivery") {
    if (!riskTags.some((tag) => tag.type === "delivery" && tag.level !== "low")) score += 4;
  }
  if (input.scenario === "nearby" && candidate.price <= 35) score += 5;
  if (input.scenario === "dineOut" && candidate.isNewToUser) score += 8;

  return Math.round(score);
}

function buildReasons(candidate: FoodCandidate, input: RecommendationInput, riskTags: RiskTag[]): string[] {
  const reasons: string[] = [];

  if (input.mood === "lowAppetite") reasons.push("适合没胃口时先吃一点，负担比较小");
  if (input.mood === "refreshingComfort") reasons.push("口味偏清爽，符合当前想吃舒服一点的状态");
  if (input.mood === "safeAndFamiliar") reasons.push("属于低踩雷的熟悉类型");
  if (input.mood === "canEatButNoIdea") reasons.push("选择成本低，适合不想纠结时下单");

  if (candidate.price >= input.profile.budgetMin && candidate.price <= input.profile.budgetMax) {
    reasons.push(`价格在你的预算 ${input.profile.budgetDescription} 内`);
  }

  if (input.scenario === "delivery") reasons.push("结合了外卖评价、价格和配送风险");
  if (input.scenario === "nearby") reasons.push("适合附近吃，决策轻、不折腾");
  if (input.scenario === "dineOut") reasons.push("适合出门吃，保留一点新鲜感");

  if (candidate.isNewToUser && riskTags.every((tag) => tag.level !== "high")) {
    reasons.push("是新选择，但当前风险控制在可接受范围");
  }

  return reasons.slice(0, 4);
}
