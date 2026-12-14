import type { Entry, NewEntry } from "./types";

export interface DateRange {
  from?: string;
  to?: string;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  list: (range?: DateRange) => {
    const params = new URLSearchParams();
    if (range?.from) params.set("from", range.from);
    if (range?.to) params.set("to", range.to);
    const qs = params.toString();
    return request<Entry[]>(qs ? `/api/entries?${qs}` : "/api/entries");
  },
  create: (entry: NewEntry) =>
    request<Entry>("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }),
  remove: (id: string) => request<void>(`/api/entries/${id}`, { method: "DELETE" }),
};