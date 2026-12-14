import { useCallback, useEffect, useMemo, useState } from "react";
import { api, type DateRange } from "./api";
import type { Entry, NewEntry } from "./types";

export function useEntries(range?: DateRange) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const from = range?.from;
  const to = range?.to;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .list({ from, to })
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  const add = useCallback(async (input: NewEntry) => {
    const created = await api.create(input);
    setEntries((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
  }, []);

  const remove = useCallback(async (id: string) => {
    await api.remove(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const visibleEntries = useMemo(
    () => entries.filter((entry) => (!from || entry.date >= from) && (!to || entry.date <= to)),
    [entries, from, to]
  );

  return { entries: visibleEntries, loading, error, add, remove };
}
