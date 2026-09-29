import type {
  ConnectionResult,
  DeliveryPlatform,
  PlatformOrderRecord,
  PlatformReviewSummary
} from "./types";

export interface DeliveryPlatformAdapter {
  platform: DeliveryPlatform;

  connect(): Promise<ConnectionResult>;

  fetchRecentOrders(params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]>;

  fetchShopReviews?(params: {
    shopName: string;
    dishName?: string;
  }): Promise<PlatformReviewSummary[]>;
}
