-- Ducky App — Database Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard → SQL Editor)

-- ============================================================
-- 1. PAIRS table (created first because users references it)
-- ============================================================
CREATE TABLE pairs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_code        TEXT UNIQUE NOT NULL,
  user_a           UUID NOT NULL,
  user_b           UUID,
  streak_count     INT DEFAULT 0,
  streak_last_date DATE,
  created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX idx_pairs_code ON pairs(pair_code);

-- ============================================================
-- 2. USERS table
-- ============================================================
CREATE TABLE users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id),
  email         TEXT NOT NULL,
  pair_id       UUID REFERENCES pairs(id),
  created_at    TIMESTAMPTZ DEFAULT now(),
  last_seen_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_users_pair_id ON users(pair_id);

-- Add foreign keys back to pairs now that users exists
ALTER TABLE pairs ADD CONSTRAINT fk_pairs_user_a FOREIGN KEY (user_a) REFERENCES users(id);
ALTER TABLE pairs ADD CONSTRAINT fk_pairs_user_b FOREIGN KEY (user_b) REFERENCES users(id);

-- ============================================================
-- 3. INTERACTIONS table
-- ============================================================
CREATE TABLE interactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_id     UUID NOT NULL REFERENCES pairs(id),
  sender_id   UUID NOT NULL REFERENCES users(id),
  type        TEXT NOT NULL CHECK (type IN ('thinking_of_you', 'hydration_reminder')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_interactions_pair_created ON interactions(pair_id, created_at DESC);
CREATE INDEX idx_interactions_sender ON interactions(sender_id);

-- ============================================================
-- 4. DEVICE TOKENS table
-- ============================================================
CREATE TABLE device_tokens (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id),
  expo_push_token  TEXT UNIQUE NOT NULL,
  platform         TEXT NOT NULL CHECK (platform IN ('ios', 'android')),
  updated_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_device_tokens_user ON device_tokens(user_id);

-- ============================================================
-- 5. ROW LEVEL SECURITY
-- ============================================================

-- Users: can only read/update their own row
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_select ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY users_insert ON users FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY users_update ON users FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Pairs: members can read, creators can insert, members can update
ALTER TABLE pairs ENABLE ROW LEVEL SECURITY;
CREATE POLICY pairs_select ON pairs FOR SELECT USING (user_a = auth.uid() OR user_b = auth.uid());
CREATE POLICY pairs_insert ON pairs FOR INSERT WITH CHECK (user_a = auth.uid());
CREATE POLICY pairs_update ON pairs FOR UPDATE USING (user_a = auth.uid() OR user_b = auth.uid());

-- Interactions: pair members can read, sender can insert
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY interactions_select ON interactions FOR SELECT
  USING (pair_id IN (SELECT id FROM pairs WHERE user_a = auth.uid() OR user_b = auth.uid()));
CREATE POLICY interactions_insert ON interactions FOR INSERT
  WITH CHECK (sender_id = auth.uid());

-- Device tokens: own tokens only
ALTER TABLE device_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY tokens_select ON device_tokens FOR SELECT USING (user_id = auth.uid());
CREATE POLICY tokens_insert ON device_tokens FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY tokens_update ON device_tokens FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============================================================
-- 6. ENABLE REALTIME on interactions table
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE interactions;
