import type { MealChoiceHistory, MealFeedbackRating } from "../domain/types";
import { STORAGE_KEYS } from "./storageKeys";

export function getChoiceHistory(userId: string): MealChoiceHistory[] {
  return getAllHistory()
    .filter((record) => record.userId === userId)
    .sort((a, b) => new Date(b.selectedAt).getTime() - new Date(a.selectedAt).getTime());
}

export function saveChoiceHistoryRecord(record: MealChoiceHistory): void {
  const existing = getAllHistory().filter((item) => item.id !== record.id);
  localStorage.setItem(STORAGE_KEYS.choiceHistory, JSON.stringify([record, ...existing]));
}

export function updateChoiceHistoryFeedback(
  historyId: string,
  userId: string,
  feedback: {
    rating: MealFeedbackRating | "noFeedback";
    reasons?: string[];
    note?: string;
  }
): void {
  const next = getAllHistory().map((record) =>
    record.id === historyId && record.userId === userId
      ? {
          ...record,
          feedbackRating: feedback.rating,
          feedbackReasons: feedback.reasons,
          feedbackNote: feedback.note
        }
      : record
  );
  localStorage.setItem(STORAGE_KEYS.choiceHistory, JSON.stringify(next));
}

export function deleteChoiceHistoryRecord(historyId: string): void {
  const next = getAllHistory().filter((record) => record.id !== historyId);
  localStorage.setItem(STORAGE_KEYS.choiceHistory, JSON.stringify(next));
}

export function clearChoiceHistory(userId: string): void {
  const next = getAllHistory().filter((record) => record.userId !== userId);
  localStorage.setItem(STORAGE_KEYS.choiceHistory, JSON.stringify(next));
}

function getAllHistory(): MealChoiceHistory[] {
  const raw = localStorage.getItem(STORAGE_KEYS.choiceHistory);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
