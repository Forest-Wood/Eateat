import type { FoodCandidate, RiskTag, UserProfile } from "./types";

const noSpicyStillSpicyPhrases = [
  "备注不辣还是辣",
  "不辣还是辣",
  "不能吃辣别点",
  "一点都不辣是假的"
];

const severeHygienePhrases = [
  "不新鲜",
  "变质",
  "异味",
  "拉肚子",
  "吃坏肚子",
  "包装脏",
  "后厨脏",
  "脏乱差",
  "食品安全问题"
];

const softRiskKeywordMap: Array<{ keyword: string; tag: RiskTag }> = [
  { keyword: "卫生信息不足", tag: { type: "hygiene", level: "unknown", message: "卫生信息不足" } },
  { keyword: "证照信息展示不明显", tag: { type: "hygiene", level: "unknown", message: "证照/后厨信息不充分" } },
  { keyword: "份量少", tag: { type: "portion", level: "medium", message: "份量可能偏少" } },
  { keyword: "图文不符", tag: { type: "photoMismatch", level: "medium", message: "存在图文不符反馈" } },
  { keyword: "配送慢", tag: { type: "delivery", level: "medium", message: "配送体验不稳定" } },
  { keyword: "偏油", tag: { type: "value", level: "medium", message: "油感可能偏明显" } }
];

export function textOfCandidate(candidate: FoodCandidate): string {
  return [
    candidate.shopName,
    candidate.dishName,
    candidate.reviewSummary.positiveSnippets.join(" "),
    candidate.reviewSummary.neutralSnippets.join(" "),
    candidate.reviewSummary.negativeSnippets.join(" "),
    candidate.reviewSummary.riskKeywords.join(" ")
  ].join(" ");
}

export function getHardFilterReason(candidate: FoodCandidate, profile: UserProfile): string | null {
  const text = textOfCandidate(candidate);
  const bannedFood = profile.bannedFoodNames.find((name) => text.includes(name));
  if (bannedFood) return `包含绝对不吃项：${bannedFood}`;

  const bannedSpicyKeyword = profile.bannedKeywords.find((keyword) => text.includes(keyword));
  if (bannedSpicyKeyword && !candidate.supportsNoSpicyNote) {
    return `明显辣味且不可备注避免：${bannedSpicyKeyword}`;
  }

  const noSpicyFailed = noSpicyStillSpicyPhrases.find((phrase) => text.includes(phrase));
  if (noSpicyFailed) return `差评显示备注不辣仍然辣：${noSpicyFailed}`;

  const hygieneHit = severeHygienePhrases.find((phrase) => text.includes(phrase));
  if (hygieneHit) return `严重卫生风险：${hygieneHit}`;

  return null;
}

export function buildRiskTags(candidate: FoodCandidate, profile: UserProfile): RiskTag[] {
  const text = textOfCandidate(candidate);
  const tags: RiskTag[] = [];
  const hasSpicyKeyword = profile.bannedKeywords.some((keyword) => text.includes(keyword));

  if (hasSpicyKeyword || candidate.tasteTags.includes("spicy")) {
    tags.push({
      type: "spicy",
      level: candidate.supportsNoSpicyNote ? "medium" : "high",
      message: candidate.supportsNoSpicyNote ? "默认有辣味，备注后仍有残留风险" : "辣味风险高"
    });
  } else {
    tags.push({ type: "spicy", level: "low", message: "未发现明显辣味风险" });
  }

  if (candidate.reviewSummary.hasHygieneEvidence || candidate.reviewSummary.hasLicenseOrKitchenEvidence) {
    tags.push({ type: "hygiene", level: "low", message: "有基础卫生或证照信息" });
  }

  for (const { keyword, tag } of softRiskKeywordMap) {
    if (text.includes(keyword)) tags.push(tag);
  }

  if (!candidate.reviewSummary.hasHygieneEvidence && !candidate.reviewSummary.hasLicenseOrKitchenEvidence) {
    tags.push({ type: "hygiene", level: "unknown", message: "卫生证据不足，需要谨慎" });
  }

  if (candidate.price > profile.budgetMax || candidate.price < profile.budgetMin) {
    tags.push({ type: "value", level: "medium", message: "价格不在默认预算区间" });
  }

  return dedupeRiskTags(tags);
}

function dedupeRiskTags(tags: RiskTag[]): RiskTag[] {
  const keySet = new Set<string>();
  return tags.filter((tag) => {
    const key = `${tag.type}-${tag.level}-${tag.message}`;
    if (keySet.has(key)) return false;
    keySet.add(key);
    return true;
  });
}

export function riskPenalty(tags: RiskTag[]): number {
  return tags.reduce((total, tag) => {
    if (tag.level === "high") return total + 45;
    if (tag.level === "medium") return total + 18;
    if (tag.level === "unknown") return total + 12;
    return total;
  }, 0);
}
