import { getImportedOrders } from "./importedOrderStorage";
import type { DeliveryPlatformAdapter } from "./platformAdapter";
import type { ConnectionResult, PlatformOrderRecord } from "./types";

export class ManualImportAdapter implements DeliveryPlatformAdapter {
  platform = "manual" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: true,
      mode: "local-import",
      message: "当前使用用户手动导入的外卖数据。"
    };
  }

  async fetchRecentOrders(params: { userId: string; limit?: number }): Promise<PlatformOrderRecord[]> {
    const orders = getImportedOrders(params.userId);
    return typeof params.limit === "number" ? orders.slice(0, params.limit) : orders;
  }
}
