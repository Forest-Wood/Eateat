import type { UploadAuditLog } from "../domain/types";
import { STORAGE_KEYS } from "../storage/storageKeys";

export function getUploadAuditLogs(): UploadAuditLog[] {
  const raw = localStorage.getItem(STORAGE_KEYS.uploadLogs);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addUploadAuditLog(log: UploadAuditLog): UploadAuditLog[] {
  const next = [log, ...getUploadAuditLogs()];
  localStorage.setItem(STORAGE_KEYS.uploadLogs, JSON.stringify(next));
  return next;
}

export function deleteUploadAuditLog(id: string): UploadAuditLog[] {
  const next = getUploadAuditLogs().filter((log) => log.id !== id);
  localStorage.setItem(STORAGE_KEYS.uploadLogs, JSON.stringify(next));
  return next;
}

export function clearUploadAuditLogs(): void {
  localStorage.removeItem(STORAGE_KEYS.uploadLogs);
}

export function createMockUploadLog(userId?: string): UploadAuditLog {
  return {
    id: crypto.randomUUID(),
    userId,
    isMock: true,
    uploadedAt: new Date().toISOString(),
    purpose: "改进本地推荐策略验证",
    uploadedFields: ["菜品特征", "脱敏店铺类型", "价格区间", "时间段", "用户反馈"],
    desensitizationStatus: "已脱敏：不含地址、支付信息、订单号和完整备注",
    userConfirmed: true,
    uploadResult: "success",
    cloudProcessingStatus: "not_uploaded"
  };
}
