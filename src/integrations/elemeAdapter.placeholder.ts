import type { DeliveryPlatformAdapter } from "./platformAdapter";
import type { ConnectionResult, PlatformOrderRecord } from "./types";

export class ElemeAdapterPlaceholder implements DeliveryPlatformAdapter {
  platform = "eleme" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: false,
      mode: "official-api-placeholder",
      message: "饿了么官方接口暂未接入。当前仅保留适配器占位。"
    };
  }

  async fetchRecentOrders(_params: { userId: string; limit?: number }): Promise<PlatformOrderRecord[]> {
    throw new Error("ElemeAdapterPlaceholder 尚未实现真实接口。");
  }
}
