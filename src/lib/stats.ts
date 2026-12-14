import type { Entry } from "../types";

export interface Summary {
  total: number;
  averageSeverity: number | null;
  mostFrequent: string | null;
  last7Days: number;
}

export function summarize(entries: Entry[], today: string): Summary {
  if (entries.length === 0) {
    return { total: 0, averageSeverity: null, mostFrequent: null, last7Days: 0 };
  }

  const counts = new Map<string, number>();
  let sum = 0;
  for (const e of entries) {
    sum += e.severity;
    counts.set(e.symptom, (counts.get(e.symptom) ?? 0) + 1);
  }
  const mostFrequent = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];

  const cutoff = shiftDate(today, -6);
  const last7Days = entries.filter((e) => e.date >= cutoff && e.date <= today).length;

  return {
    total: entries.length,
    averageSeverity: Math.round((sum / entries.length) * 10) / 10,
    mostFrequent,
    last7Days,
  };
}

export function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function uniqueSymptoms(entries: Entry[]): string[] {
  return [...new Set(entries.map((e) => e.symptom))].sort();
}

// One point per date, one key per symptom, so recharts can draw a line per symptom.
export function toChartData(entries: Entry[]): Record<string, string | number>[] {
  const byDate = new Map<string, Record<string, string | number>>();
  for (const e of entries) {
    const row = byDate.get(e.date) ?? { date: e.date };
    // If a symptom is logged twice on the same day keep the worse one.
    row[e.symptom] = Math.max(Number(row[e.symptom] ?? 0), e.severity);
    byDate.set(e.date, row);
  }
  return [...byDate.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}
