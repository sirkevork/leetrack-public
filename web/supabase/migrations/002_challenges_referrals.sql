-- ============================================================
-- Leetrack Migration 002 — Challenges, Referrals, Badges
-- Run in Supabase Dashboard SQL Editor AFTER 001_v2_schema.sql
-- ============================================================


-- ============================================================
-- 1. Add referred_by to profiles
-- ============================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;


-- ============================================================
-- 2. Expand challenges table
-- ============================================================

ALTER TABLE challenges ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS constraints TEXT[] DEFAULT '{}';
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ;
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS ends_at TIMESTAMPTZ;

-- Convert challenges.rules from text → text[] if still a single text column
DO $$
DECLARE
  v_col_type text;
BEGIN
  SELECT data_type INTO v_col_type
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'challenges' AND column_name = 'rules';

  IF v_col_type = 'text' THEN
    ALTER TABLE challenges ALTER COLUMN rules TYPE text[] USING string_to_array(rules, ',');
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;


-- ============================================================
-- 3. Partial unique index — only one active challenge at a time
-- ============================================================

CREATE UNIQUE INDEX IF NOT EXISTS challenges_one_active
  ON challenges (is_active)
  WHERE is_active = true;


-- ============================================================
-- 4. user_badges table
-- ============================================================

CREATE TABLE IF NOT EXISTS user_badges (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_name TEXT NOT NULL,
  earned_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, badge_name)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'user_badges' AND policyname = 'Users can view their own badges'
  ) THEN
    CREATE POLICY "Users can view their own badges"
      ON user_badges FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges (user_id);


-- ============================================================
-- 5. challenge_completions table (if not created in 001)
-- ============================================================

CREATE TABLE IF NOT EXISTS challenge_completions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, challenge_id)
);

ALTER TABLE challenge_completions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'challenge_completions' AND policyname = 'Users can manage their own completions'
  ) THEN
    CREATE POLICY "Users can manage their own completions"
      ON challenge_completions FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;


-- ============================================================
-- 6. Update handle_new_user() to capture referred_by metadata
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, free_credits, is_pro, subscription_tier, onboarding_completed, referred_by)
  VALUES (
    new.id,
    3,
    false,
    'free',
    false,
    CASE
      WHEN (new.raw_user_meta_data->>'referred_by') IS NOT NULL
        AND (new.raw_user_meta_data->>'referred_by') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN (new.raw_user_meta_data->>'referred_by')::UUID
      ELSE NULL
    END
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================
-- 7. Ensure challenges RLS allows public read
-- ============================================================

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'challenges' AND policyname = 'Anyone can view challenges'
  ) THEN
    CREATE POLICY "Anyone can view challenges"
      ON challenges FOR SELECT
      USING (true);
  END IF;
END $$;
