-- Polls (/polls)
-- Run this once in the Supabase SQL Editor.
--
-- One row per person per poll. The questions and their starting options live
-- in the site's source (src/data/polls.ts); this table only holds the votes.
--
-- Votes are public to read. They are written through the function below
-- instead of a direct insert: each browser keeps a random id, and the table
-- stores only its SHA-256, so nobody can overwrite another person's vote by
-- reading the table.

CREATE TABLE IF NOT EXISTS poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id TEXT NOT NULL,
  voter_key TEXT NOT NULL,   -- sha256 of the browser's random id
  voter_name TEXT,           -- optional
  ranking JSONB NOT NULL,    -- array of option names, first place first
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (poll_id, voter_key),
  CONSTRAINT poll_votes_sizes CHECK (
    length(poll_id) <= 60
    AND (voter_name IS NULL OR length(voter_name) <= 40)
    AND jsonb_typeof(ranking) = 'array'
    AND length(ranking::text) <= 2000
  )
);

ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anyone can read votes" ON poll_votes;
CREATE POLICY "anyone can read votes" ON poll_votes FOR SELECT USING (true);

REVOKE ALL ON poll_votes FROM anon;
GRANT SELECT ON poll_votes TO anon;

-- Cast or change a vote. Voting again from the same browser replaces the old vote.
CREATE OR REPLACE FUNCTION cast_poll_vote(p_poll TEXT, p_voter TEXT, p_name TEXT, p_ranking JSONB)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO poll_votes (poll_id, voter_key, voter_name, ranking)
  VALUES (
    p_poll,
    encode(sha256(convert_to(p_voter, 'UTF8')), 'hex'),
    NULLIF(trim(p_name), ''),
    p_ranking
  )
  ON CONFLICT (poll_id, voter_key) DO UPDATE
    SET voter_name = EXCLUDED.voter_name,
        ranking = EXCLUDED.ranking,
        updated_at = NOW();
$$;

GRANT EXECUTE ON FUNCTION cast_poll_vote(TEXT, TEXT, TEXT, JSONB) TO anon;
