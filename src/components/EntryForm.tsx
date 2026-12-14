import { useState, type FormEvent } from "react";
import type { NewEntry } from "../types";

interface Props {
  onSubmit: (entry: NewEntry) => Promise<void>;
}

const today = () => new Date().toISOString().slice(0, 10);

export function EntryForm({ onSubmit }: Props) {
  const [date, setDate] = useState(today());
  const [symptom, setSymptom] = useState("");
  const [severity, setSeverity] = useState(5);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!symptom.trim()) {
      setError("Please enter a symptom");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ date, symptom, severity, notes });
      setSymptom("");
      setNotes("");
      setSeverity(5);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Log a symptom</h2>
      <label>
        Date
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label>
        Symptom
        <input value={symptom} onChange={(e) => setSymptom(e.target.value)} placeholder="e.g. headache" maxLength={60} />
      </label>
      <label>
        <span>Severity: <strong>{severity}</strong>/10</span>
        <input type="range" min={1} max={10} value={severity} onChange={(e) => setSeverity(Number(e.target.value))} />
      </label>
      <label>
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={500} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" disabled={saving}>{saving ? "Saving..." : "Add entry"}</button>
    </form>
  );
}
