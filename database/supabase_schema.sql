-- Create the analyses table for the Dashboard
CREATE TABLE analyses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  track_name text NOT NULL,
  bpm numeric NOT NULL,
  lufs numeric NOT NULL,
  brightness numeric NOT NULL,
  ai_advice text NOT NULL,
  energy_curve jsonb, -- array of RMS values for the line chart
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Create policy so users can only see their own analyses
CREATE POLICY "Users can insert their own analyses" ON analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own analyses" ON analyses
  FOR SELECT USING (auth.uid() = user_id);
