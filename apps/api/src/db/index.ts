import { drizzle } from "drizzle-orm/better-sqlite3";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";
import Database from "better-sqlite3";


const sqlite = new Database("./movie_store.db");

export const db: BetterSQLite3Database<typeof schema> = drizzle(sqlite, {
  logger: true,
});
