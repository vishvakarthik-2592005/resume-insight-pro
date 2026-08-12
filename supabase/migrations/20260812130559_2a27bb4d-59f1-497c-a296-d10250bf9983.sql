DROP POLICY IF EXISTS "Anyone can create an analysis" ON public.analyses;
DROP POLICY IF EXISTS "Anyone can delete analyses" ON public.analyses;
DROP POLICY IF EXISTS "Anyone can read analyses" ON public.analyses;

REVOKE ALL ON public.analyses FROM anon;
REVOKE ALL ON public.analyses FROM authenticated;
GRANT ALL ON public.analyses TO service_role;

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;