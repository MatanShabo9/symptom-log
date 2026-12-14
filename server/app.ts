import express from "express";
import { EntryStore } from "./store";
import { parseNewEntry } from "./validate";

export function createApp(store: EntryStore) {
  const app = express();
  app.use(express.json());

  app.get("/api/entries", (req, res) => {
    const { from, to } = req.query;
    res.json(store.list(typeof from === "string" ? from : undefined, typeof to === "string" ? to : undefined));
  });

  app.post("/api/entries", (req, res) => {
    const parsed = parseNewEntry(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.status(201).json(store.add(parsed.value));
  });

  app.delete("/api/entries/:id", (req, res) => {
    if (!store.remove(req.params.id)) {
      res.status(404).json({ error: "Entry not found" });
      return;
    }
    res.status(204).end();
  });

  return app;
}
