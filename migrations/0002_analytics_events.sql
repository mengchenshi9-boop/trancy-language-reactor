-- The site's own first-party measurement: every event the pages POST to
-- /api/_site/events lands here, one row per event, with the JSON body kept
-- verbatim next to the parsed name and page path.
CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
