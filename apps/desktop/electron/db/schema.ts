/**
 * Database Schema using sql.js (SQLite in memory/file)
 * NO better-sqlite3, NO drizzle-orm, NO prisma - pure SQL only
 */

export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
-- Presets table
CREATE TABLE IF NOT EXISTS presets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  is_default INTEGER DEFAULT 0,
  video_settings TEXT NOT NULL,
  audio_settings TEXT NOT NULL,
  effects TEXT NOT NULL,
  overlays TEXT
);

-- Queue items table
CREATE TABLE IF NOT EXISTS queue_items (
  id TEXT PRIMARY KEY,
  input_path TEXT NOT NULL,
  output_path TEXT NOT NULL,
  preset_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  progress REAL DEFAULT 0,
  error TEXT,
  created_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER,
  duration_ms INTEGER,
  output_size_bytes INTEGER,
  FOREIGN KEY (preset_id) REFERENCES presets(id)
);

-- Settings table (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- License cache table
CREATE TABLE IF NOT EXISTS license_cache (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  token_data TEXT,
  cached_at INTEGER NOT NULL
);

-- Processing history table
CREATE TABLE IF NOT EXISTS processing_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  queue_item_id TEXT,
  input_path TEXT NOT NULL,
  output_path TEXT NOT NULL,
  preset_name TEXT,
  status TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  duration_ms INTEGER,
  input_size_bytes INTEGER,
  output_size_bytes INTEGER,
  error_message TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_queue_status ON queue_items(status);
CREATE INDEX IF NOT EXISTS idx_queue_created ON queue_items(created_at);
CREATE INDEX IF NOT EXISTS idx_history_started ON processing_history(started_at);
`;

export const DEFAULT_SETTINGS_SQL = `
INSERT OR IGNORE INTO settings (key, value) VALUES 
  ('language', '"en"'),
  ('theme', '"system"'),
  ('output_directory', '""'),
  ('temp_directory', '""'),
  ('max_concurrent_encodes', '2'),
  ('encoder_mode', '"balanced"'),
  ('auto_start_queue', 'false'),
  ('minimize_to_tray', 'false'),
  ('close_to_tray', 'true'),
  ('notifications_enabled', 'true'),
  ('sound_enabled', 'true')
`;

export const MIGRATIONS: Record<number, string[]> = {
  1: [
    CREATE_TABLES_SQL,
    DEFAULT_SETTINGS_SQL,
  ],
};
