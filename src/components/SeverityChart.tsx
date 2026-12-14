import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Entry } from "../types";
import { toChartData, uniqueSymptoms } from "../lib/stats";

const COLORS = ["#2563eb", "#dc2626", "#16a34a", "#d97706", "#7c3aed", "#0891b2"];

export function SeverityChart({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <p className="muted">No data to chart yet.</p>;

  const symptoms = uniqueSymptoms(entries);
  const data = toChartData(entries);

  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer minWidth={0}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} fontSize={12} />
          <YAxis domain={[0, 10]} fontSize={12} />
          <Tooltip />
          <Legend />
          {symptoms.map((s, i) => (
            <Line key={s} type="monotone" dataKey={s} stroke={COLORS[i % COLORS.length]} strokeWidth={2} connectNulls isAnimationActive={false} dot={{ r: 3 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
