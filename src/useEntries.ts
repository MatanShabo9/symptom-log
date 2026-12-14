import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Entry, NewEntry } from "./types";

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .list()
      .then((data) => !cancelled && setEntries(data))
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const add = useCallback(async (input: NewEntry) => {
    const created = await api.create(input);
    setEntries((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
  }, []);

  const remove = useCallback(async (id: string) => {
    await api.remove(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { entries, loading, error, add, remove };
}
