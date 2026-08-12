// Database schema using sql.js (pure SQL)
export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS presets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    effects_config TEXT NOT NULL,
    encoder_mode TEXT DEFAULT 'cpu',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS queue_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    input_path TEXT NOT NULL,
    output_path TEXT NOT NULL,
    preset_id INTEGER,
    status TEXT DEFAULT 'pending',
    progress REAL DEFAULT 0,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    started_at DATETIME,
    completed_at DATETIME,
    FOREIGN KEY (preset_id) REFERENCES presets(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS license_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT,
    hwid TEXT,
    expires_at DATETIME,
    is_valid INTEGER DEFAULT 1,
    cached_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_queue_status ON queue_items(status);
  CREATE INDEX IF NOT EXISTS idx_queue_created ON queue_items(created_at);
`;

export const INSERT_DEFAULT_SETTINGS_SQL = `
  INSERT OR IGNORE INTO settings (key, value) VALUES 
    ('language', '"ru"'),
    ('encoder_mode', '"cpu"'),
    ('output_folder', '""'),
    ('max_concurrent_jobs', '"2"'),
    ('delete_original', '"false"'),
    ('safe_mode', '"true"');
`;

export const MIGRATIONS_SQL = [
  // Future migrations can be added here
];
