import type { MealFeedback } from "../domain/types";
import { STORAGE_KEYS } from "./storageKeys";

export function getFeedbackList(userId?: string): MealFeedback[] {
  const raw = localStorage.getItem(STORAGE_KEYS.feedback);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    const feedback: MealFeedback[] = Array.isArray(parsed) ? parsed : [];
    return userId ? feedback.filter((item) => item.userId === userId) : feedback;
  } catch {
    return [];
  }
}

export function saveMealFeedback(feedback: MealFeedback): void {
  const previous = getFeedbackList().filter((item) =>
    item.userId !== feedback.userId || item.historyId !== feedback.historyId
  );
  const next = [feedback, ...previous].slice(0, 100);
  localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(next));
}

export function clearFeedbackList(): void {
  localStorage.removeItem(STORAGE_KEYS.feedback);
}
