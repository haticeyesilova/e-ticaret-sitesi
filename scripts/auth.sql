-- Auth tabloları
CREATE TABLE IF NOT EXISTS shop_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shop_sessions (
  token TEXT PRIMARY KEY,
  user_id INT NOT NULL REFERENCES shop_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shop_sessions_user ON shop_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_shop_sessions_expires ON shop_sessions(expires_at);
