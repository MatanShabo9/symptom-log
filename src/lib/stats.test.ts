import { summarize, shiftDate, toChartData, uniqueSymptoms } from "./stats";
import type { Entry } from "../types";

const e = (date: string, symptom: string, severity: number): Entry => ({ id: date + symptom, date, symptom, severity, notes: "" });

describe("summarize", () => {
  it("handles no data", () => {
    expect(summarize([], "2026-01-10")).toEqual({ total: 0, averageSeverity: null, mostFrequent: null, last7Days: 0 });
  });

  it("computes average, most frequent symptom and last 7 days", () => {
    const entries = [e("2026-01-01", "headache", 4), e("2026-01-05", "headache", 6), e("2026-01-09", "fatigue", 5), e("2026-01-10", "headache", 9)];
    const s = summarize(entries, "2026-01-10");
    expect(s.total).toBe(4);
    expect(s.averageSeverity).toBe(6);
    expect(s.mostFrequent).toBe("headache");
    expect(s.last7Days).toBe(3);
  });

  it("breaks frequency ties alphabetically", () => {
    expect(summarize([e("2026-01-01", "b", 1), e("2026-01-02", "a", 1)], "2026-01-02").mostFrequent).toBe("a");
  });
});

describe("shiftDate", () => {
  it("crosses month boundaries", () => {
    expect(shiftDate("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("chart helpers", () => {
  it("merges entries per date and keeps the worst severity", () => {
    const data = toChartData([e("2026-01-02", "headache", 3), e("2026-01-01", "fatigue", 5), e("2026-01-02", "headache", 7)]);
    expect(data).toEqual([
      { date: "2026-01-01", fatigue: 5 },
      { date: "2026-01-02", headache: 7 },
    ]);
  });

  it("lists unique symptoms sorted", () => {
    expect(uniqueSymptoms([e("2026-01-01", "b", 1), e("2026-01-02", "a", 1), e("2026-01-03", "b", 1)])).toEqual(["a", "b"]);
  });
});
