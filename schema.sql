-- Cloudflare D1 Schema for Quick Polls

CREATE TABLE IF NOT EXISTS polls (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  poll_type TEXT NOT NULL CHECK (poll_type IN ('stars', 'single', 'multi')),
  options_json TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  creator_name_norm TEXT NOT NULL,
  edit_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  poll_id TEXT NOT NULL,
  voter_name TEXT NOT NULL,
  voter_name_norm TEXT NOT NULL,
  selection_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(poll_id, voter_name_norm),
  FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON votes(poll_id);
