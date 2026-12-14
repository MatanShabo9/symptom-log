import type { NewEntry } from "../src/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseNewEntry(body: unknown): { ok: true; value: NewEntry } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Body must be a JSON object" };
  const { date, symptom, severity, notes } = body as Record<string, unknown>;

  if (typeof date !== "string" || !DATE_RE.test(date) || Number.isNaN(Date.parse(date))) {
    return { ok: false, error: "date must be a valid YYYY-MM-DD string" };
  }
  if (typeof symptom !== "string" || symptom.trim().length === 0 || symptom.length > 60) {
    return { ok: false, error: "symptom is required (max 60 chars)" };
  }
  if (typeof severity !== "number" || !Number.isInteger(severity) || severity < 1 || severity > 10) {
    return { ok: false, error: "severity must be an integer between 1 and 10" };
  }
  if (notes !== undefined && (typeof notes !== "string" || notes.length > 500)) {
    return { ok: false, error: "notes must be a string (max 500 chars)" };
  }
  return { ok: true, value: { date, symptom: symptom.trim().toLowerCase(), severity, notes: (notes as string | undefined)?.trim() ?? "" } };
}
