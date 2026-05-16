-- Run this in your Supabase SQL Editor to create the applications table

CREATE TABLE applications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name   TEXT NOT NULL,
  job_title      TEXT NOT NULL,
  job_url        TEXT,
  status         TEXT NOT NULL CHECK (status IN ('wishlist', 'applied', 'phone_screen', 'interview', 'offer', 'rejected')),
  salary_min     INTEGER,
  salary_max     INTEGER,
  location       TEXT,
  notes          TEXT,
  date_applied   DATE,
  interview_date TIMESTAMPTZ,
  position       INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Policy: users can only access their own rows
CREATE POLICY "Users can manage their own applications"
  ON applications
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
