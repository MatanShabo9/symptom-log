export interface Entry {
  id: string;
  date: string; // YYYY-MM-DD
  symptom: string;
  severity: number; // 1-10
  notes: string;
}

export type NewEntry = Omit<Entry, "id">;
