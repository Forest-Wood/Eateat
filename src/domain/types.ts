export type AppPage =
  | "login"
  | "register"
  | "tasteOnboarding"
  | "accountSettings"
  | "home"
  | "scenario"
  | "mood"
  | "recommendation"
  | "postMealFeedback"
  | "choiceHistory"
  | "dataImport"
  | "privacy";

export type MealScenario = "delivery" | "nearby" | "dineOut";

export type MoodState =
  | "lowAppetite"
  | "canEatButNoIdea"
  | "refreshingComfort"
  | "safeAndFamiliar";

export type AppetiteDetail =
  | "smallLightMeal"
  | "coldDrinkWithSimpleStaple"
  | "normalButNotGreasy";

export type StapleType =
  | "rice"
  | "noodle"
  | "riceNoodle"
  | "wrap"
  | "lightMeal"
  | "sandwich"
  | "riceBall"
  | "other";

export type TasteTag =
  | "refreshing"
  | "notGreasy"
  | "sweetSour"
  | "savory"
  | "tomato"
  | "milky"
  | "warmComfort"
  | "comfortAfterEating"
  | "spicy"
  | "heavyOil";

export type RiskLevel = "low" | "medium" | "high" | "unknown";

export type RiskType =
  | "spicy"
  | "hygiene"
  | "portion"
  | "photoMismatch"
  | "delivery"
  | "value";

export type RiskTag = {
  type: RiskType;
  level: RiskLevel;
  message: string;
};

export type UserProfile = {
  id: string;
  budgetMin: number;
  budgetMax: number;
  budgetDescription: string;
  spiceTolerance: "none" | "low" | "medium" | "high";
  bannedFoodNames: string[];
  bannedKeywords: string[];
  preferredStapleRanking: StapleType[];
  preferredTasteTags: TasteTag[];
  privacy: {
    readOnly: boolean;
    requireConfirmBeforeRead: boolean;
    requireReviewBeforeUpload: boolean;
    keepLocalUploadLog: boolean;
  };
};

export type UserAccount = {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
  avatarType?: "default" | "uploaded";
  createdAt: string;
  profileCompleted: boolean;
};

export type NoveltyPreference = "conservative" | "balanced" | "exploratory";

export type UserTasteProfile = {
  userId: string;
  budgetMin: number;
  budgetMax: number;
  spiceTolerance: "none" | "low" | "medium" | "high";
  bannedFoodNames: string[];
  bannedKeywords: string[];
  preferredStapleRanking: StapleType[];
  preferredTasteTags: TasteTag[];
  noveltyPreference: NoveltyPreference;
  privacySettings: {
    allowReadOrders: boolean;
    requireConfirmBeforeRead: boolean;
    requireReviewBeforeUpload: boolean;
    keepLocalUploadLog: boolean;
  };
};

export type OrderRecord = {
  id: string;
  candidateId?: string;
  shopName: string;
  dishName: string;
  orderedAt: string;
  price: number;
  stapleType: StapleType;
  tags: TasteTag[];
  userRating?: "satisfied" | "neutral" | "unsatisfied";
};

export type ReviewSummary = {
  positiveSnippets: string[];
  neutralSnippets: string[];
  negativeSnippets: string[];
  riskKeywords: string[];
  templatedPraiseSuspected: boolean;
  recentNegativeCluster?: string;
  hasHygieneEvidence?: boolean;
  hasLicenseOrKitchenEvidence?: boolean;
};

export type FoodCandidate = {
  id: string;
  shopName: string;
  dishName: string;
  imageUrl: string;
  price: number;
  stapleType: StapleType;
  tasteTags: TasteTag[];
  supportsNoSpicyNote: boolean;
  isNewToUser: boolean;
  reviewSummary: ReviewSummary;
};

export type RankedCandidate = FoodCandidate & {
  score: number;
  reasons: string[];
  riskTags: RiskTag[];
};

export type CurrentContext = {
  mealTime: "breakfast" | "lunch" | "dinner" | "lateNight";
  weather?: "mild" | "hot" | "cold" | "rainy";
};

export type RejectionReason =
  | "tooExpensive"
  | "looksGreasy"
  | "lowAppetite"
  | "tooSimilar"
  | "dislikeShop"
  | "hygieneConcern"
  | "spicyConcern"
  | "badImage";

export type RejectionContext = {
  excludedCandidateIds: string[];
  rejectedShopNames: string[];
  rejectionReasons: RejectionReason[];
  refreshCount: number;
};

export type RejectionFeedback = {
  candidateId: string;
  reasons: RejectionReason[];
  note?: string;
  createdAt: string;
  sessionOnly: boolean;
};

export type SatisfiedReason =
  | "goodTaste"
  | "comfortableAfterEating"
  | "goodPrice"
  | "goodPortion"
  | "matchesPhoto"
  | "notSpicy"
  | "matchesMood"
  | "wantAgain"
  | "newFoodSuccess";

export type NeutralReason =
  | "ordinaryTaste"
  | "belowExpectation"
  | "averagePortion"
  | "averagePrice"
  | "notWantAgain"
  | "moodNotPerfect"
  | "photoLooksBetter"
  | "acceptableButNotFirstChoice";

export type UnsatisfiedReason =
  | "badTaste"
  | "tooGreasy"
  | "feltUncomfortable"
  | "photoMismatch"
  | "tooSpicy"
  | "badHygiene"
  | "smallPortion"
  | "notWorthPrice"
  | "slowDelivery"
  | "moodMismatch";

export type MealFeedbackRating = "satisfied" | "neutral" | "unsatisfied";

export type MealFeedback = {
  id: string;
  userId: string;
  historyId: string;
  candidateId: string;
  rating: MealFeedbackRating;
  reasons: string[];
  note?: string;
  createdAt: string;
};

export type MealChoiceHistory = {
  id: string;
  userId: string;
  candidateId: string;
  shopName: string;
  dishName: string;
  price: number;
  scenario: MealScenario;
  mood: MoodState;
  selectedAt: string;
  imageUrl?: string;
  stapleType?: StapleType;
  tasteTags?: TasteTag[];
  feedbackRating?: MealFeedbackRating | "noFeedback";
  feedbackReasons?: string[];
  feedbackNote?: string;
};

export type RecommendationInput = {
  profile: UserProfile;
  scenario: MealScenario;
  mood: MoodState;
  appetiteDetail?: AppetiteDetail;
  currentContext: CurrentContext;
  recentOrders: OrderRecord[];
  candidates: FoodCandidate[];
  rejectionContext?: RejectionContext;
  now?: number;
};

export type RecommendationResult = {
  candidates: RankedCandidate[];
  debugSummary: string[];
};

export type UploadAuditLog = {
  id: string;
  userId?: string;
  isMock?: boolean;
  uploadedAt: string;
  purpose: string;
  uploadedFields: string[];
  desensitizationStatus: string;
  userConfirmed: boolean;
  uploadResult: "success" | "failed" | "cancelled";
  cloudProcessingStatus: "not_uploaded" | "pending" | "processed" | "failed";
};
