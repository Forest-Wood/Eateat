export type DeliveryPlatform = "meituan" | "eleme" | "manual" | "mock";

export type PlatformOrderRecord = {
  id: string;
  userId: string;
  platform: DeliveryPlatform;
  shopName: string;
  dishName: string;
  price: number;
  orderedAt: string;
  imageUrl?: string;
  category?: string;
  quantity?: number;
  userFeedback?: "satisfied" | "neutral" | "unsatisfied" | "noFeedback";
  tags: string[];
  rawSource: "imported" | "api" | "manual" | "mock";
  importedAt: string;
};

export type PlatformReviewSummary = {
  shopName: string;
  dishName?: string;
  positiveSnippets: string[];
  neutralSnippets: string[];
  negativeSnippets: string[];
  riskKeywords: string[];
  templatedPraiseSuspected?: boolean;
  recentNegativeCluster?: string;
  hasHygieneEvidence?: boolean;
  hasLicenseOrKitchenEvidence?: boolean;
};

export type ConnectionResult = {
  success: boolean;
  mode: "mock" | "local-import" | "official-api-placeholder";
  message: string;
};
