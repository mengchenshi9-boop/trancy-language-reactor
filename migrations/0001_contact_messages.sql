-- The contact form's one table. The privacy policy promises only the reply
-- address and the message body are kept, so the schema keeps exactly that
-- plus the time it arrived.
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
