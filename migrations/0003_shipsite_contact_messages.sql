-- The contract table the site's own QA reads after a visitor sends the contact
-- form: one row per message, the reply address and message text kept as JSON
-- in payload (with the optional name), plus the page path and arrival time.
-- The older contact_messages table stays in place; nothing writes to it now.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
