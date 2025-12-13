import { drizzle } from 'drizzle-orm/sql-js';
import initSqlJs from 'sql.js';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import * as schema from './schema.js';

// Initialize SQL.js database
async function initDb() {
  const SQL = await initSqlJs();
  
  // Check if we have an existing database file or need to run SQL
  const dataPath = join(process.cwd(), 'data', 'sqlite-sakila-schema.sql');
  
  const sqlDb = new SQL.Database();
  
  // If SQL schema file exists, execute it
  if (existsSync(dataPath)) {
    try {
      const sqlStatements = readFileSync(dataPath, 'utf-8');
      // Use exec which can handle multiple statements better
      sqlDb.exec(sqlStatements);
      console.log('✅ Database schema loaded from SQL file');
    } catch (error) {
      console.warn('⚠️  Could not load SQL file, using Drizzle schema instead:', error);
      // If SQL file fails, we'll just use empty database with Drizzle schema
    }
  }
  
  return drizzle(sqlDb, { schema });
}

// Initialize and export the database
export const db = await initDb();
