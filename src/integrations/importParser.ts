import type { PlatformOrderRecord } from "./types";

export type ImportParseResult = {
  validOrders: PlatformOrderRecord[];
  invalidRows: {
    rowIndex: number;
    reason: string;
    raw: unknown;
  }[];
};

export function parseImportedJson(input: string, userId: string): ImportParseResult {
  try {
    const parsed = JSON.parse(input);
    if (!Array.isArray(parsed)) {
      return { validOrders: [], invalidRows: [{ rowIndex: 0, reason: "JSON 顶层必须是数组", raw: parsed }] };
    }
    return parseRows(parsed, userId, 1);
  } catch {
    return { validOrders: [], invalidRows: [{ rowIndex: 0, reason: "文件格式错误：无法解析 JSON。", raw: input.slice(0, 80) }] };
  }
}

export function parseImportedCsv(input: string, userId: string): ImportParseResult {
  const lines = input.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { validOrders: [], invalidRows: [{ rowIndex: 0, reason: "CSV 文件为空或缺少表头。", raw: "" }] };
  }
  const headers = splitCsvLine(lines[0]).map((header) => header.trim());
  if (headers.length === 0) {
    return { validOrders: [], invalidRows: [{ rowIndex: 0, reason: "CSV 文件为空或缺少表头。", raw: lines[0] }] };
  }
  const rows = lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = values[index] ?? "";
      return acc;
    }, {});
  });
  return parseRows(rows, userId, 2);
}

function parseRows(rows: unknown[], userId: string, rowOffset: number): ImportParseResult {
  const validOrders: PlatformOrderRecord[] = [];
  const invalidRows: ImportParseResult["invalidRows"] = [];

  rows.forEach((raw, index) => {
    const row = normalizeRow(raw);
    const rowIndex = index + rowOffset;
    if (!row.shopName) {
      invalidRows.push({ rowIndex, reason: "缺少 shopName", raw });
      return;
    }
    if (!row.dishName) {
      invalidRows.push({ rowIndex, reason: "缺少 dishName", raw });
      return;
    }
    const price = Number(row.price);
    if (!Number.isFinite(price)) {
      invalidRows.push({ rowIndex, reason: "price 不是数字", raw });
      return;
    }
    const orderedTime = new Date(row.orderedAt);
    if (!row.orderedAt || Number.isNaN(orderedTime.getTime())) {
      invalidRows.push({ rowIndex, reason: "orderedAt 不是可解析日期", raw });
      return;
    }

    validOrders.push({
      id: createImportId(),
      userId,
      platform: parsePlatform(row.platform),
      shopName: row.shopName,
      dishName: row.dishName,
      price,
      orderedAt: orderedTime.toISOString(),
      imageUrl: row.imageUrl || undefined,
      category: row.category || undefined,
      quantity: row.quantity ? Number(row.quantity) : undefined,
      userFeedback: parseFeedback(row.userFeedback),
      tags: parseTags(row.tags),
      rawSource: "imported",
      importedAt: new Date().toISOString()
    });
  });

  return { validOrders, invalidRows };
}

function normalizeRow(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") return {};
  const record = raw as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, Array.isArray(value) ? value.join(";") : String(value ?? "").trim()])
  );
}

function parsePlatform(value?: string): PlatformOrderRecord["platform"] {
  if (value === "meituan" || value === "eleme" || value === "mock") return value;
  return "manual";
}

function parseFeedback(value?: string): PlatformOrderRecord["userFeedback"] {
  if (value === "satisfied" || value === "neutral" || value === "unsatisfied" || value === "noFeedback") return value;
  return undefined;
}

function parseTags(value?: string): string[] {
  if (!value) return [];
  return value
    .split(/[;，,]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function splitCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === "\"") {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

function createImportId(): string {
  return crypto.randomUUID?.() ?? `imported-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
