-- ============================================================
-- Leetrack V2 Schema Migration
-- Run in Supabase Dashboard SQL Editor in order
-- ============================================================

-- ============================================================
-- PHASE 1: Expand Profiles Table
-- ============================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS primary_daw text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS secondary_daws text[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS genre_preferences text[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS experience_level text DEFAULT 'intermediate';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS display_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_tier text DEFAULT 'free';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS stripe_subscription_id text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_period_end timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sessions_this_month integer DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS month_reset_date date DEFAULT CURRENT_DATE;

-- Migrate existing is_pro users to the correct tier string
UPDATE profiles SET subscription_tier = 'pro' WHERE is_pro = true;
UPDATE profiles SET subscription_tier = 'free' WHERE is_pro = false OR is_pro IS NULL;

-- Update the auto-create trigger for new fields (now starts with 3 free sessions and false onboarding)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, free_credits, is_pro, subscription_tier, onboarding_completed)
  VALUES (new.id, 3, false, 'free', false);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add RLS policy for profile updates (users can update their own profile)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profiles' AND policyname = 'Users can update their own profile'
  ) THEN
    CREATE POLICY "Users can update their own profile"
      ON profiles FOR UPDATE
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;


-- ============================================================
-- PHASE 2: Create Tracks Table
-- ============================================================

CREATE TABLE IF NOT EXISTS tracks (
  id                       uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id                  uuid REFERENCES auth.users NOT NULL,
  name                     text NOT NULL,
  genre                    text,
  subgenre                 text,
  daw                      text,
  bpm                      numeric,
  key                      text,
  current_completion_score integer DEFAULT 0,
  audio_url                text,       -- URL in Supabase Storage
  stem_urls                jsonb,      -- { drums: url, bass: url, ... }
  created_at               timestamptz DEFAULT now(),
  updated_at               timestamptz DEFAULT now()
);

ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'tracks' AND policyname = 'Users can manage their own tracks'
  ) THEN
    CREATE POLICY "Users can manage their own tracks"
      ON tracks FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_tracks_user_id ON tracks(user_id);
CREATE INDEX IF NOT EXISTS idx_tracks_created_at ON tracks(created_at DESC);


-- ============================================================
-- PHASE 3: Create Sessions Table (Replaces Analyses)
-- ============================================================

CREATE TABLE IF NOT EXISTS sessions (
  id                       uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id                  uuid REFERENCES auth.users NOT NULL,
  track_id                 uuid REFERENCES tracks(id) ON DELETE CASCADE NOT NULL,

  -- Context provided by user
  track_stage              text,           -- 'idea', 'sketch', 'partial', 'nearly_done'
  stuck_description        text,
  mood_tags                text[] DEFAULT '{}',
  reference_track          text,

  -- Analysis results from Python API
  bpm                      numeric,
  key                      text,
  lufs                     numeric,
  brightness               numeric,
  energy_curve             jsonb,          -- array of RMS values
  detected_genre           text,
  detected_instruments     text[] DEFAULT '{}',
  detected_mood            jsonb,          -- { categorical, valence, arousal }
  detected_sections        jsonb,          -- array of { name, start, end, bars }

  -- AI coaching output
  completion_score         integer,
  coaching_data            jsonb,          -- full coaching JSON from Qwen2-Audio
  suggestions              jsonb,          -- array of suggestion objects

  -- Metadata
  audio_url                text,
  created_at               timestamptz DEFAULT now()
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'sessions' AND policyname = 'Users can manage their own sessions'
  ) THEN
    CREATE POLICY "Users can manage their own sessions"
      ON sessions FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_track_id ON sessions(track_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at DESC);


-- ============================================================
-- PHASE 5: Create Supporting Tables
-- ============================================================

-- User insights (AI-detected patterns across multiple sessions)
CREATE TABLE IF NOT EXISTS user_insights (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         uuid REFERENCES auth.users NOT NULL,
  insight_type    text NOT NULL,   -- 'pattern', 'strength', 'weakness', 'suggestion'
  content         text NOT NULL,
  category        text,            -- 'arrangement', 'transitions', 'sound_selection', etc.
  source_sessions uuid[] DEFAULT '{}',
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

ALTER TABLE user_insights ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'user_insights' AND policyname = 'Users can view their own insights'
  ) THEN
    CREATE POLICY "Users can view their own insights"
      ON user_insights FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- Challenges (weekly/monthly creative prompts)
CREATE TABLE IF NOT EXISTS challenges (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title           text NOT NULL,
  description     text NOT NULL,
  rules           text,
  challenge_type  text DEFAULT 'weekly',  -- 'weekly', 'monthly', 'special'
  start_date      date NOT NULL,
  end_date        date NOT NULL,
  badge_name      text,
  badge_icon      text,
  created_at      timestamptz DEFAULT now()
);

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

-- Challenge completions
CREATE TABLE IF NOT EXISTS challenge_completions (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         uuid REFERENCES auth.users NOT NULL,
  challenge_id    uuid REFERENCES challenges(id) NOT NULL,
  session_id      uuid REFERENCES sessions(id),
  completed_at    timestamptz DEFAULT now(),
  UNIQUE(user_id, challenge_id)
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

-- Chat usage tracking (for free tier rate limiting: 10 messages/day)
CREATE TABLE IF NOT EXISTS chat_usage (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         uuid REFERENCES auth.users NOT NULL,
  message_date    date NOT NULL DEFAULT CURRENT_DATE,
  message_count   integer DEFAULT 0,
  UNIQUE(user_id, message_date)
);

ALTER TABLE chat_usage ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'chat_usage' AND policyname = 'Users can manage their own chat usage'
  ) THEN
    CREATE POLICY "Users can manage their own chat usage"
      ON chat_usage FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;


-- ============================================================
-- PHASE 6: Genres Table
-- ============================================================

CREATE TABLE IF NOT EXISTS genres (
  slug                  text PRIMARY KEY,
  name                  text NOT NULL,
  parent_slug           text REFERENCES genres(slug),
  bpm_min               integer,
  bpm_max               integer,
  description           text,
  core_instruments      text[] DEFAULT '{}',
  arrangement_template  jsonb,
  energy_curve          jsonb,
  common_mistakes       text[] DEFAULT '{}',
  must_have_elements    text[] DEFAULT '{}',
  reference_tracks      jsonb,
  daw_tips              jsonb,
  created_at            timestamptz DEFAULT now()
);

ALTER TABLE genres ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'genres' AND policyname = 'Anyone can view genres'
  ) THEN
    CREATE POLICY "Anyone can view genres"
      ON genres FOR SELECT
      USING (true);
  END IF;
END $$;
