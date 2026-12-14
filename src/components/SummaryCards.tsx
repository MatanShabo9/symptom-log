import type { Summary } from "../lib/stats";

export function SummaryCards({ summary }: { summary: Summary }) {
  const items = [
    ["Entries", summary.total],
    ["Avg severity", summary.averageSeverity ?? "-"],
    ["Most frequent", summary.mostFrequent ?? "-"],
    ["Last 7 days", summary.last7Days],
  ] as const;

  return (
    <div className="summary">
      {items.map(([label, value]) => (
        <div className="card stat" key={label}>
          <span className="stat-label">{label}</span>
          <span className="stat-value">{value}</span>
        </div>
      ))}
    </div>
  );
}
