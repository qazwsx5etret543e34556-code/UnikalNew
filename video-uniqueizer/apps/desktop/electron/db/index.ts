import initSqlJs, { Database } from 'sql.js';
import { app } from 'electron';
import { join } from 'path';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'fs';
import { CREATE_TABLES_SQL, INSERT_DEFAULT_SETTINGS_SQL } from './schema.js';

let db: Database | null = null;
const DB_PATH = join(app.getPath('userData'), 'database.sqlite');

export async function initDatabase(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs();
  
  // Load existing database or create new one
  if (existsSync(DB_PATH)) {
    const fileBuffer = readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    // Ensure directory exists
    const dbDir = join(DB_PATH, '..');
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }
    db = new SQL.Database();
  }

  // Create tables
  db.run(CREATE_TABLES_SQL);
  db.run(INSERT_DEFAULT_SETTINGS_SQL);
  
  // Save initial database
  saveDatabase();

  return db;
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function saveDatabase(): void {
  if (!db) return;
  
  const data = db.export();
  const buffer = Buffer.from(data);
  writeFileSync(DB_PATH, buffer);
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}

// Helper functions for common operations
export function runQuery<T>(sql: string, params?: any[]): T[] {
  const database = getDatabase();
  try {
    const stmt = database.prepare(sql);
    if (params) {
      stmt.bind(params);
    }
    
    const results: T[] = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return results;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
}

export function executeQuery(sql: string, params?: any[]): void {
  const database = getDatabase();
  try {
    database.run(sql, params);
    saveDatabase();
  } catch (error) {
    console.error('Execute error:', error);
    throw error;
  }
}
