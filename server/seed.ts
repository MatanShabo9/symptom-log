import type { Entry } from "../src/types";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// A few weeks of plausible data so the dashboard isn't empty on first run.
const rows: [number, string, number, string][] = [
  [27, "headache", 6, "Long screen day"],
  [25, "fatigue", 5, ""],
  [24, "headache", 7, "Skipped lunch"],
  [21, "back pain", 4, "After sitting for hours"],
  [20, "fatigue", 6, "Slept 5h"],
  [18, "headache", 5, ""],
  [16, "back pain", 6, ""],
  [14, "fatigue", 4, ""],
  [13, "headache", 8, "Migraine, took ibuprofen"],
  [11, "headache", 6, ""],
  [9, "back pain", 3, "Stretching helped"],
  [8, "fatigue", 5, ""],
  [6, "headache", 4, "Drank more water"],
  [4, "back pain", 3, ""],
  [3, "fatigue", 3, "Slept well"],
  [1, "headache", 3, ""],
];

export const seedEntries: Entry[] = rows.map(([ago, symptom, severity, notes], i) => ({
  id: `seed-${i + 1}`,
  date: daysAgo(ago),
  symptom,
  severity,
  notes,
}));
