import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Entry, NewEntry } from "../src/types";

// Tiny persistence layer. A JSON file is enough for a single-user demo,
// and keeps the project runnable without a database.
export class EntryStore {
  private entries: Entry[];

  constructor(private file?: string, seed: Entry[] = []) {
    if (file && existsSync(file)) {
      this.entries = JSON.parse(readFileSync(file, "utf8"));
    } else {
      this.entries = [...seed];
      this.flush();
    }
  }

  list(from?: string, to?: string): Entry[] {
    return this.entries
      .filter((e) => (!from || e.date >= from) && (!to || e.date <= to))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  add(input: NewEntry): Entry {
    const entry = { id: randomUUID(), ...input };
    this.entries.push(entry);
    this.flush();
    return entry;
  }

  remove(id: string): boolean {
    const before = this.entries.length;
    this.entries = this.entries.filter((e) => e.id !== id);
    this.flush();
    return this.entries.length < before;
  }

  private flush() {
    if (this.file) writeFileSync(this.file, JSON.stringify(this.entries, null, 2));
  }
}
