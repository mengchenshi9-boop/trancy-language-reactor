-- The contract table behind POST /api/_site/events: one row per in-page event
-- (page_view, task_start, task_complete, export), the whole event body kept
-- verbatim as JSON in payload beside its parsed name and page path.
-- The older analytics_events table stays in place; nothing writes to it now.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
