import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

const dbPath = './movie_store.db';
const sqlPath = './data/sqlite-sakila-schema.sql';

console.log('🔨 Initializing database...');

// Delete existing database if it exists
const db = new Database(dbPath);

// Read and execute SQL file
const sql = readFileSync(sqlPath, 'utf-8');

// Split by semicolon and execute each statement
const statements = sql
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('/*'));

let executed = 0;
let failed = 0;

for (const statement of statements) {
  try {
    db.exec(statement);
    executed++;
  } catch (error) {
    // Skip comments and empty statements
    if (!statement.match(/^\s*(--|\/\*)/)) {
      failed++;
      console.error(`Failed to execute: ${statement.substring(0, 50)}...`);
      console.error(`Error: ${error.message}`);
    }
  }
}

// Check results
const actorCount = db.prepare('SELECT COUNT(*) as count FROM actor').get();
const filmCount = db.prepare('SELECT COUNT(*) as count FROM film').get();
const categoryCount = db.prepare('SELECT COUNT(*) as count FROM category').get();

console.log('✅ Database initialized!');
console.log(`📊 Executed ${executed} statements (${failed} failed)`);
console.log(`🎭 Actors: ${actorCount.count}`);
console.log(`🎬 Films: ${filmCount.count}`);
console.log(`📂 Categories: ${categoryCount.count}`);

db.close();
