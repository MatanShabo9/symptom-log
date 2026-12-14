import type { Entry, NewEntry } from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  list: () => request<Entry[]>("/api/entries"),
  create: (entry: NewEntry) =>
    request<Entry>("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }),
  remove: (id: string) => request<void>(`/api/entries/${id}`, { method: "DELETE" }),
};
