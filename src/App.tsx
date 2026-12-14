import { useMemo, useState } from "react";
import { EntryForm } from "./components/EntryForm";
import { EntryList } from "./components/EntryList";
import { SeverityChart } from "./components/SeverityChart";
import { SummaryCards } from "./components/SummaryCards";
import { summarize, uniqueSymptoms } from "./lib/stats";
import { useEntries } from "./useEntries";

export default function App() {
  const { entries, loading, error, add, remove } = useEntries();
  const [filter, setFilter] = useState("all");

  const visible = useMemo(() => (filter === "all" ? entries : entries.filter((e) => e.symptom === filter)), [entries, filter]);
  const summary = useMemo(() => summarize(visible, new Date().toISOString().slice(0, 10)), [visible]);

  return (
    <main className="container">
      <header>
        <h1>SymptomLog</h1>
        <p className="muted">Track symptoms over time and spot patterns before your next doctor visit.</p>
      </header>

      {error && <p role="alert" className="error">Could not load entries: {error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="toolbar">
            <label>
              Symptom{" "}
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All</option>
                {uniqueSymptoms(entries).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <SummaryCards summary={summary} />
          <section className="card">
            <h2>Severity over time</h2>
            <SeverityChart entries={visible} />
          </section>
          <div className="grid">
            <EntryForm onSubmit={add} />
            <section className="card">
              <h2>History</h2>
              <EntryList entries={visible} onDelete={remove} />
            </section>
          </div>
        </>
      )}
    </main>
  );
}
