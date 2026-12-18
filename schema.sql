-- Cloudflare D1 schema for blog comments.
-- Apply with: npx wrangler d1 execute <DATABASE_NAME> --file=./schema.sql (add --remote for production)

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Blog post slug
  post TEXT NOT NULL,
  -- One-level-deep replies; deleting a comment also deletes its replies
  parent_id INTEGER DEFAULT NULL REFERENCES comments(id) ON DELETE CASCADE,
  -- Commenter's display name
  author TEXT NOT NULL,
  -- Optional; never displayed, used only for reply notifications
  email TEXT DEFAULT NULL,
  body TEXT NOT NULL,
  -- 0 = pending, 1 = approved
  approved INTEGER DEFAULT 0,
  -- SHA-256 of the commenter's IP (never the raw IP); used only for rate limiting
  ip_hash TEXT DEFAULT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_post_approved ON comments(post, approved);
CREATE INDEX IF NOT EXISTS idx_ip_created ON comments(ip_hash, created_at);
