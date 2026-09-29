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
import { getHistorySignals } from "./historySignals";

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
  const now = input.now ?? Date.now();
  const debugSummary: string[] = [];
  const rejectedByHardFilter: string[] = [];

  const ranked = input.candidates
    .map((sourceCandidate) => {
      if (input.rejectionContext?.excludedCandidateIds.includes(sourceCandidate.id) ||
        input.rejectionContext?.rejectedShopNames.includes(sourceCandidate.shopName)) return null;
      const history = getHistorySignals(sourceCandidate, input.recentOrders, now);
      const candidate = { ...sourceCandidate, isNewToUser: history.isNewToUser };
      const hardFilterReason = getHardFilterReason(candidate, input.profile);
      if (hardFilterReason) {
        rejectedByHardFilter.push(`${candidate.dishName}：${hardFilterReason}`);
        return null;
      }

      const riskTags = buildRiskTags(candidate, input.profile);
      const score = scoreCandidate(candidate, riskTags, input) + history.adjustment;
      return {
        ...candidate,
        score,
        riskTags,
        reasons: [...history.reasons, ...buildReasons(candidate, input)].slice(0, 4)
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

  score -= riskPenalty(riskTags);
  if (candidate.reviewSummary.templatedPraiseSuspected) score -= 8;

  const rejectionContext = input.rejectionContext;
  if (rejectionContext) {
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

function buildReasons(candidate: FoodCandidate, input: RecommendationInput): string[] {
  const reasons: string[] = [];

  if (candidate.tasteTags.some((tag) => moodTasteMap[input.mood]?.includes(tag))) {
    reasons.push("菜品的口味标签与你这次选择的状态相符");
  }
  if (input.mood === "safeAndFamiliar" && !candidate.isNewToUser) {
    reasons.push("这道菜出现在你已启用的历史记录中");
  }
  if (candidate.tasteTags.some((tag) => input.profile.preferredTasteTags.includes(tag))) {
    reasons.push("包含你在口味设置中偏好的标签");
  }

  if (candidate.price >= input.profile.budgetMin && candidate.price <= input.profile.budgetMax) {
    reasons.push(`价格在你的预算 ${input.profile.budgetDescription} 内`);
  }

  return reasons.slice(0, 4);
}
