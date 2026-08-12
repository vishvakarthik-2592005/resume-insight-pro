CREATE TABLE public.analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  resume_filename text NOT NULL,
  job_title text,
  overall_score integer NOT NULL,
  skills_score integer NOT NULL,
  keyword_score integer NOT NULL,
  relevance_score integer NOT NULL,
  completeness_score integer NOT NULL,
  matched_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  suggestions jsonb NOT NULL DEFAULT '[]'::jsonb,
  word_count integer NOT NULL DEFAULT 0,
  page_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX analyses_device_created_idx ON public.analyses (device_id, created_at DESC);

GRANT SELECT, INSERT, DELETE ON public.analyses TO anon;
GRANT SELECT, INSERT, DELETE ON public.analyses TO authenticated;
GRANT ALL ON public.analyses TO service_role;

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create an analysis" ON public.analyses FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can read analyses" ON public.analyses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can delete analyses" ON public.analyses FOR DELETE TO anon, authenticated USING (true);