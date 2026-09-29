import { STORAGE_KEYS } from "../storage/storageKeys";
import type { PlatformOrderRecord } from "./types";

export function getImportedOrders(userId: string): PlatformOrderRecord[] {
  return getAllImportedOrders()
    .filter((order) => order.userId === userId)
    .sort((a, b) => new Date(b.orderedAt).getTime() - new Date(a.orderedAt).getTime());
}

export function saveImportedOrders(userId: string, orders: PlatformOrderRecord[]): void {
  const others = getAllImportedOrders().filter((order) => order.userId !== userId);
  localStorage.setItem(STORAGE_KEYS.importedOrders, JSON.stringify([...orders, ...others]));
}

export function appendImportedOrders(userId: string, orders: PlatformOrderRecord[]): void {
  const current = getImportedOrders(userId);
  const knownKeys = new Set(current.map(duplicateKey));
  const deduped = orders.filter((order) => {
    const key = duplicateKey(order);
    if (knownKeys.has(key)) return false;
    knownKeys.add(key);
    return true;
  });
  saveImportedOrders(userId, [...deduped, ...current]);
}

export function deleteImportedOrder(userId: string, orderId: string): void {
  saveImportedOrders(
    userId,
    getImportedOrders(userId).filter((order) => order.id !== orderId)
  );
}

export function clearImportedOrders(userId: string): void {
  const next = getAllImportedOrders().filter((order) => order.userId !== userId);
  localStorage.setItem(STORAGE_KEYS.importedOrders, JSON.stringify(next));
}

function getAllImportedOrders(): PlatformOrderRecord[] {
  const raw = localStorage.getItem(STORAGE_KEYS.importedOrders);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function duplicateKey(order: PlatformOrderRecord): string {
  return `${order.shopName}-${order.dishName}-${order.orderedAt}-${order.price}`;
}
