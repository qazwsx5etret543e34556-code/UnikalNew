import initSqlJs, { Database } from 'sql.js';
import path from 'path';
import { app } from 'electron';
import fs from 'fs/promises';
import { logger } from '../logger.js';
import { CREATE_TABLES_SQL, SCHEMA_VERSION } from './schema.js';

let db: Database | null = null;
const DB_PATH = path.join(app.getPath('userData'), 'database.sqlite');

export async function initDatabase(): Promise<Database> {
  if (db) {
    return db;
  }

  try {
    const SQL = await initSqlJs();
    
    // Try to load existing database
    try {
      const dbData = await fs.readFile(DB_PATH);
      db = new SQL.Database(dbData);
      logger.info('Database loaded from disk');
    } catch {
      // Create new database
      db = new SQL.Database();
      logger.info('Created new in-memory database');
    }

    // Run schema
    db.run(CREATE_TABLES_SQL);
    logger.info('Database schema initialized');

    // Save to disk
    saveDatabase();

    return db;
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export async function saveDatabase(): Promise<void> {
  if (!db) return;

  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    await fs.writeFile(DB_PATH, buffer);
    logger.debug('Database saved to disk');
  } catch (error) {
    logger.error('Failed to save database:', error);
  }
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await saveDatabase();
    db.close();
    db = null;
    logger.info('Database closed');
  }
}

// Helper functions for common operations
export async function runQuery(sql: string, params?: any[]): Promise<void> {
  const database = getDatabase();
  database.run(sql, params);
  await saveDatabase();
}

export async function fetchOne<T>(sql: string, params?: any[]): Promise<T | null> {
  const database = getDatabase();
  const stmt = database.prepare(sql);
  
  if (params) {
    stmt.bind(params);
  }

  if (stmt.step()) {
    const row = stmt.getAsObject() as T;
    stmt.free();
    return row;
  }
  
  stmt.free();
  return null;
}

export async function fetchAll<T>(sql: string, params?: any[]): Promise<T[]> {
  const database = getDatabase();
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
}
