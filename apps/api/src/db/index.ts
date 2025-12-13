import { drizzle } from "drizzle-orm/better-sqlite3";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database is in the data directory at the root of the api folder
const dbPath = join(__dirname, "../../data/movie_store.db");
const sqlite = new Database(dbPath);

export const db: BetterSQLite3Database<typeof schema> = drizzle(sqlite, {
  logger: true,
});
