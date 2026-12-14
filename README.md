# SymptomLog

A small full-stack app for logging symptoms and seeing how they change over time. Built to practice React + TypeScript against a real (if tiny) REST API instead of hard-coded data.

![Dashboard](docs/dashboard.png)

## What it does

- Log a symptom with a date, severity (1-10) and optional notes
- Line chart of severity over time, one line per symptom (Recharts)
- Summary cards: total entries, average severity, most frequent symptom, entries in the last 7 days
- Filter everything by symptom, delete entries
- Server-side validation, so bad input is rejected even if someone skips the UI

## Stack

- **Client:** React 19, TypeScript, Vite, Recharts
- **Server:** Node, Express, TypeScript (run with tsx)
- **Tests:** Vitest, Testing Library, supertest

## Running it

```bash
npm install
npm run dev        # API on :3001, Vite dev server on :5173
```

Production-style, single process:

```bash
npm run build
npm start          # http://localhost:3001 serves the API and the built client
```

Tests and type check:

```bash
npm test
npm run typecheck
```

On first start the API writes `server/data.json` with a few weeks of sample data. Delete the file to reset.

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/entries?from=&to=` | Sorted by date. `from` / `to` are optional `YYYY-MM-DD` |
| POST | `/api/entries` | Body: `date`, `symptom`, `severity`, `notes?`. Returns 201, or 400 with `{ error }` |
| DELETE | `/api/entries/:id` | 204, or 404 |

## Layout

```
server/   Express app (app.ts), validation, JSON-file store, seed data
src/
  components/   form, list, chart, summary cards
  lib/stats.ts  pure functions for the summary and chart data
  useEntries.ts hook that owns fetching and local state updates
  api.ts        thin fetch wrapper
```

The Express app is built by `createApp(store)` so tests can run it against an in-memory store without opening a port.

## Decisions and limits

- Persistence is a JSON file. Fine for one user, would not survive concurrent writers. Next step would be SQLite or Postgres behind the same `EntryStore` interface.
- Stats are computed on the client from the full list. That is fine for hundreds of entries, not for years of data. A server-side summary endpoint would be the fix.
- Symptoms are free text, lowercased on the server so "Headache" and "headache" group together. A fixed list or autocomplete would be better.
- No auth and no users. This is a demo, and it should not be used for real medical data as is.
- The Recharts bundle makes the JS chunk larger than 500 kB. Lazy-loading the chart would help.

## Possible next steps

- Date range picker using the existing `from` / `to` params
- Edit entries
- Export to CSV

## Background

An AI coding assistant created the starter app, including the React client, Express API, tests, and documentation. The starter was imported as a single commit.
