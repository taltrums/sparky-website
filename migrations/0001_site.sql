CREATE TABLE IF NOT EXISTS insights_daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('view','gumroad_click')),
  page TEXT NOT NULL,
  source TEXT NOT NULL,
  campaign TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,event,page,source,campaign)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS insight_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL,
  source TEXT NOT NULL,
  campaign TEXT NOT NULL,
  device TEXT NOT NULL,
  entry_page TEXT NOT NULL,
  entry_sequence INTEGER NOT NULL,
  exit_page TEXT NOT NULL,
  exit_sequence INTEGER NOT NULL,
  guide_started INTEGER NOT NULL DEFAULT 0,
  guide_completed INTEGER NOT NULL DEFAULT 0,
  pdf_clicked INTEGER NOT NULL DEFAULT 0,
  engaged_sequence INTEGER,
  gumroad_sequence INTEGER
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS insight_sessions_day ON insight_sessions(day);
CREATE INDEX IF NOT EXISTS insight_sessions_source ON insight_sessions(source,campaign,day);

CREATE TABLE IF NOT EXISTS insight_session_pages (
  session_id TEXT NOT NULL REFERENCES insight_sessions(id) ON DELETE CASCADE,
  page TEXT NOT NULL,
  PRIMARY KEY(session_id,page)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS insight_session_steps (
  session_id TEXT NOT NULL REFERENCES insight_sessions(id) ON DELETE CASCADE,
  from_page TEXT NOT NULL,
  to_page TEXT NOT NULL,
  PRIMARY KEY(session_id,from_page,to_page)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS guides (
  slug TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK(status IN ('draft','published')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  file_key TEXT,
  file_name TEXT,
  file_size INTEGER
);
CREATE INDEX IF NOT EXISTS guides_publication ON guides(status,published_at DESC);
