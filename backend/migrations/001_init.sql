CREATE TABLE IF NOT EXISTS schema_migrations (
  id TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sync_accounts (
  id UUID PRIMARY KEY,
  sync_key_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversations (
  account_id UUID NOT NULL REFERENCES sync_accounts(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  platform TEXT NOT NULL,
  contact TEXT NOT NULL,
  messages JSONB NOT NULL,
  profile JSONB,
  relationship_stage TEXT DEFAULT 'initial',
  first_interaction BIGINT NOT NULL,
  last_interaction BIGINT NOT NULL,
  trust_score REAL DEFAULT 0.5,
  conversation_health REAL DEFAULT 0.5,
  advice_history JSONB DEFAULT '[]'::jsonb,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (account_id, id)
);

CREATE TABLE IF NOT EXISTS user_profiles (
  account_id UUID NOT NULL REFERENCES sync_accounts(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  preferences JSONB NOT NULL,
  dating_goals JSONB NOT NULL,
  conversation_patterns JSONB NOT NULL,
  success_metrics JSONB NOT NULL,
  learning_data JSONB NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (account_id, id)
);

CREATE TABLE IF NOT EXISTS dating_insights (
  account_id UUID NOT NULL REFERENCES sync_accounts(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  conversation_id TEXT NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  confidence REAL NOT NULL,
  timestamp BIGINT NOT NULL,
  acted_upon BOOLEAN DEFAULT FALSE,
  effectiveness REAL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (account_id, id)
);

CREATE INDEX IF NOT EXISTS idx_sync_conversations_account ON conversations(account_id);
CREATE INDEX IF NOT EXISTS idx_sync_insights_account ON dating_insights(account_id);
CREATE INDEX IF NOT EXISTS idx_sync_insights_conversation ON dating_insights(account_id, conversation_id);
