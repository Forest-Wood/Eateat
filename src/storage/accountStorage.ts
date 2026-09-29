import type { UserAccount, UserTasteProfile } from "../domain/types";
import { STORAGE_KEYS } from "./storageKeys";

export function getCurrentUser(): UserAccount | null {
  return readJson<UserAccount | null>(STORAGE_KEYS.currentUser, null);
}

export function setCurrentUser(user: UserAccount): void {
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
}

export function clearCurrentUser(): void {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

export function getUsers(): UserAccount[] {
  return readJson<UserAccount[]>(STORAGE_KEYS.users, []);
}

export function saveUser(user: UserAccount): void {
  const users = getUsers();
  const next = users.some((item) => item.id === user.id) ? users : [user, ...users];
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(next));
}

export function updateUser(user: UserAccount): void {
  const users = getUsers();
  const next = users.some((item) => item.id === user.id)
    ? users.map((item) => (item.id === user.id ? user : item))
    : [user, ...users];
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(next));
  const current = getCurrentUser();
  if (current?.id === user.id) setCurrentUser(user);
}

export function findUserByUsername(username: string): UserAccount | null {
  const normalized = username.trim().toLowerCase();
  return (
    getUsers().find(
      (user) => user.username.toLowerCase() === normalized || user.email?.toLowerCase() === normalized
    ) ?? null
  );
}

export const findUserByName = findUserByUsername;

export function getUserProfile(userId: string): UserTasteProfile | null {
  const profiles = readJson<Record<string, UserTasteProfile>>(STORAGE_KEYS.profile, {});
  return profiles[userId] ?? null;
}

export function saveUserProfile(profile: UserTasteProfile): void {
  const profiles = readJson<Record<string, UserTasteProfile>>(STORAGE_KEYS.profile, {});
  profiles[profile.userId] = profile;
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profiles));
}

function readJson<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
