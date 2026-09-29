import type { DeliveryPlatformAdapter } from "./platformAdapter";
import type { ConnectionResult, PlatformOrderRecord } from "./types";

export class MeituanAdapterPlaceholder implements DeliveryPlatformAdapter {
  platform = "meituan" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: false,
      mode: "official-api-placeholder",
      message: "美团官方接口暂未接入。当前仅保留适配器占位。"
    };
  }

  async fetchRecentOrders(_params: { userId: string; limit?: number }): Promise<PlatformOrderRecord[]> {
    throw new Error("MeituanAdapterPlaceholder 尚未实现真实接口。");
  }
}
