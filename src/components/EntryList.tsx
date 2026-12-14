import type { Entry } from "../types";

interface Props {
  entries: Entry[];
  onDelete: (id: string) => void;
}

export function EntryList({ entries, onDelete }: Props) {
  if (entries.length === 0) return <p className="muted">No entries match.</p>;

  return (
    <ul className="entries">
      {[...entries].reverse().map((e) => (
        <li key={e.id}>
          <span className={`badge sev-${e.severity >= 7 ? "high" : e.severity >= 4 ? "mid" : "low"}`}>{e.severity}</span>
          <div className="entry-main">
            <strong>{e.symptom}</strong> <span className="muted">{e.date}</span>
            {e.notes && <div className="muted">{e.notes}</div>}
          </div>
          <button className="link" onClick={() => onDelete(e.id)} aria-label={`Delete ${e.symptom} on ${e.date}`}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
