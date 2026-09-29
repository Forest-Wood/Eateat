const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const compiled = (file) => require(join(process.env.EATEAT_TEST_BUILD_DIR, file));
const { getRecommendations } = compiled("domain/recommendationEngine.js");
const { getHistorySignals } = compiled("domain/historySignals.js");
const { buildRecommendationHistory } = compiled("services/recommendationHistory.js");
const { getChoiceHistory, saveChoiceHistoryRecord, updateChoiceHistoryFeedback, deleteChoiceHistoryRecord } = compiled("storage/choiceHistoryStorage.js");
const { getFeedbackList, saveMealFeedback } = compiled("storage/feedbackStorage.js");

const now = Date.parse("2026-09-29T12:00:00Z");
const day = 86400000;
const candidate = {
  id: "dish-a", shopName: "测试餐厅", dishName: "番茄饭", imageUrl: "", price: 25,
  stapleType: "rice", tasteTags: ["tomato"], supportsNoSpicyNote: false, isNewToUser: false,
  reviewSummary: { positiveSnippets: [], neutralSnippets: [], negativeSnippets: [], riskKeywords: [], templatedPraiseSuspected: false }
};
const profile = {
  id: "alice", budgetMin: 10, budgetMax: 40, budgetDescription: "10-40 元", spiceTolerance: "none",
  bannedFoodNames: [], bannedKeywords: [], preferredStapleRanking: ["rice"], preferredTasteTags: ["tomato"],
  privacy: { readOnly: true, requireConfirmBeforeRead: false, requireReviewBeforeUpload: true, keepLocalUploadLog: true }
};
const order = (overrides = {}) => ({
  id: "o1", shopName: candidate.shopName, dishName: candidate.dishName, price: 25,
  stapleType: "rice", tags: ["tomato"], orderedAt: new Date(now - day).toISOString(), ...overrides
});
const choice = (overrides = {}) => ({
  id: "h1", userId: "alice", candidateId: candidate.id, shopName: candidate.shopName,
  dishName: candidate.dishName, price: 25, selectedAt: new Date(now - day).toISOString(),
  scenario: "delivery", mood: "canEatButNoIdea", feedbackRating: "noFeedback", ...overrides
});
const imported = (overrides = {}) => ({
  ...order(), userId: "alice", platform: "manual", rawSource: "imported", category: "rice", importedAt: new Date(now).toISOString(), ...overrides
});
const history = (overrides = {}) => buildRecommendationHistory({
  userId: "alice", allowReadHistory: true, importedOrders: [], choiceHistory: [], ...overrides
});
const recommend = (overrides = {}) => getRecommendations({
  profile, scenario: "delivery", mood: "canEatButNoIdea", currentContext: { mealTime: "lunch" },
  recentOrders: [], candidates: [candidate], now, ...overrides
});

beforeEach(() => {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  }});
});

test("new users have no synthetic history", () => {
  assert.deepEqual(history(), { orders: [], importedOrderCount: 0, feedbackCount: 0 });
});

test("history is account-scoped and excludes mock imports and unrated choices", () => {
  const result = history({
    importedOrders: [imported(), imported({ id: "bob", userId: "bob" }), imported({ id: "mock", rawSource: "mock" })],
    choiceHistory: [choice(), choice({ id: "rated", feedbackRating: "satisfied" }), choice({ id: "bob", userId: "bob", feedbackRating: "satisfied" })]
  });
  assert.equal(result.importedOrderCount, 1);
  assert.equal(result.feedbackCount, 1);
  assert.equal(result.orders.length, 2);
});

test("disabling history removes both imported and feedback signals", () => {
  assert.deepEqual(history({ allowReadHistory: false, importedOrders: [imported()], choiceHistory: [choice({ feedbackRating: "satisfied" })] }), history());
});

test("old rated records remain usable without snapshot fields", () => {
  const result = history({ choiceHistory: [choice({ feedbackRating: "satisfied" })] });
  assert.equal(result.orders[0].stapleType, "other");
  assert.deepEqual(result.orders[0].tags, []);
  assert.equal(getHistorySignals(candidate, result.orders, now).adjustment, 10);
});

test("satisfied and unsatisfied feedback move ranking in the expected direction", () => {
  const score = (rating) => recommend({ recentOrders: [order({ userRating: rating })] }).candidates[0].score;
  assert.ok(score("satisfied") > score("neutral"));
  assert.ok(score("neutral") > score("unsatisfied"));
  assert.match(recommend({ recentOrders: [order({ userRating: "satisfied" })] }).candidates[0].reasons[0], /最近一次反馈是满意/);
});

test("latest opinion supersedes old ratings and duplicate records cannot inflate the score", () => {
  const older = order({ userRating: "satisfied", orderedAt: new Date(now - 2 * day).toISOString() });
  const newer = order({ userRating: "neutral" });
  const signal = getHistorySignals(candidate, [older, newer, older, newer], now);
  assert.equal(signal.adjustment, -8);
  assert.match(signal.reasons[0], /一般/);
});

test("repetition expires after seven days, but familiarity does not", () => {
  assert.equal(getHistorySignals(candidate, [order()], now).adjustment, -8);
  const signal = getHistorySignals(candidate, [order({ orderedAt: new Date(now - 8 * day).toISOString() })], now);
  assert.equal(signal.adjustment, 0);
  assert.equal(signal.isNewToUser, false);
});

test("invalid and future dates do not affect recommendations", () => {
  const records = [order({ orderedAt: "bad", userRating: "satisfied" }), order({ orderedAt: new Date(now + day).toISOString(), userRating: "satisfied" })];
  assert.deepEqual(getHistorySignals(candidate, records, now), getHistorySignals(candidate, [], now));
});

test("same-named dishes at other restaurants do not inherit feedback", () => {
  const signal = getHistorySignals(candidate, [order({ shopName: "另一家店", userRating: "unsatisfied" })], now);
  assert.equal(signal.adjustment, -4);
  assert.equal(signal.isNewToUser, true);
  assert.deepEqual(signal.reasons, []);
});

test("hard exclusions cannot be overridden by positive feedback", () => {
  assert.equal(recommend({ profile: { ...profile, bannedFoodNames: ["番茄"] }, recentOrders: [order({ userRating: "satisfied" })] }).candidates.length, 0);
});

test("rejected candidates never return merely because the pool is small", () => {
  const rejectionContext = { excludedCandidateIds: [candidate.id], rejectedShopNames: [], rejectionReasons: [], refreshCount: 1 };
  assert.equal(recommend({ rejectionContext }).candidates.length, 0);
  assert.equal(recommend({ rejectionContext: { ...rejectionContext, excludedCandidateIds: [], rejectedShopNames: [candidate.shopName] } }).candidates.length, 0);
});

test("novelty is derived from history instead of the mock candidate flag", () => {
  assert.equal(recommend().candidates[0].isNewToUser, true);
  assert.equal(recommend({ recentOrders: [order()] }).candidates[0].isNewToUser, false);
});

test("select, rate, edit and delete form a working recommendation feedback loop", () => {
  saveChoiceHistoryRecord(choice());
  const read = () => history({ choiceHistory: getChoiceHistory("alice") });
  assert.equal(read().orders.length, 0);
  updateChoiceHistoryFeedback("h1", "alice", { rating: "satisfied" });
  assert.equal(read().orders[0].userRating, "satisfied");
  updateChoiceHistoryFeedback("h1", "alice", { rating: "unsatisfied" });
  assert.equal(read().orders.length, 1);
  assert.equal(read().orders[0].userRating, "unsatisfied");
  deleteChoiceHistoryRecord("h1");
  assert.equal(read().orders.length, 0);
});

test("feedback edits are scoped to the owning account", () => {
  saveChoiceHistoryRecord(choice());
  updateChoiceHistoryFeedback("h1", "bob", { rating: "satisfied" });
  assert.equal(getChoiceHistory("alice")[0].feedbackRating, "noFeedback");
});

test("saving an edited feedback replaces that meal's old feedback, preserving other accounts", () => {
  const feedback = { id: "f1", userId: "alice", historyId: "h1", candidateId: "dish-a", rating: "satisfied", reasons: [], createdAt: new Date(now).toISOString() };
  saveMealFeedback(feedback);
  saveMealFeedback({ ...feedback, id: "f2", userId: "bob" });
  saveMealFeedback({ ...feedback, id: "f3", rating: "unsatisfied" });
  assert.equal(getFeedbackList("alice").length, 1);
  assert.equal(getFeedbackList("alice")[0].rating, "unsatisfied");
  assert.equal(getFeedbackList("bob").length, 1);
});
