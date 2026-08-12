// Database schema using pure SQL (sql.js)
// No ORM, no better-sqlite3, no drizzle, no prisma

export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
  -- Queue items table
  CREATE TABLE IF NOT EXISTS queue_items (
    id TEXT PRIMARY KEY,
    input_path TEXT NOT NULL,
    output_path TEXT,
    preset_id TEXT,
    status TEXT DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    error TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER DEFAULT (strftime('%s', 'now')),
    completed_at INTEGER
  );

  -- Processing history table
  CREATE TABLE IF NOT EXISTS processing_history (
    id TEXT PRIMARY KEY,
    input_path TEXT NOT NULL,
    output_path TEXT,
    input_hash TEXT,
    output_hash TEXT,
    duration_ms INTEGER,
    file_size_in INTEGER,
    file_size_out INTEGER,
    effects_applied TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  -- License tokens table (for offline activation)
  CREATE TABLE IF NOT EXISTS license_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    device_id TEXT NOT NULL,
    issued_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  -- Application logs table
  CREATE TABLE IF NOT EXISTS app_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  -- Create indexes for performance
  CREATE INDEX IF NOT EXISTS idx_queue_status ON queue_items(status);
  CREATE INDEX IF NOT EXISTS idx_history_created ON processing_history(created_at);
  CREATE INDEX IF NOT EXISTS idx_logs_level ON app_logs(level);
  CREATE INDEX IF NOT EXISTS idx_logs_created ON app_logs(created_at);
`;

export const MIGRATIONS: Record<number, string[]> = {
  1: [
    // Initial schema - already in CREATE_TABLES_SQL
  ],
};

export function getMigrationSQL(version: number): string[] {
  return MIGRATIONS[version] || [];
}
