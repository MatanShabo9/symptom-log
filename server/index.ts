import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createApp } from "./app";
import { EntryStore } from "./store";
import { seedEntries } from "./seed";
import express from "express";
import { existsSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const store = new EntryStore(join(here, "data.json"), seedEntries);
const app = createApp(store);

// After `npm run build` the API also serves the built client.
const dist = join(here, "..", "dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
}

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
