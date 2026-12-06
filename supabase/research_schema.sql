-- Schema untuk Dashboard Penelitian Kangkung: Smart Garden Indoor (A) vs Konvensional (B)
-- Salin SELURUH isi file ini (Ctrl+A lalu Ctrl+C), tempel di SQL Editor Supabase, lalu klik Run.

CREATE TABLE IF NOT EXISTS public.sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  air_temp_c DOUBLE PRECISION,
  air_humidity_pct DOUBLE PRECISION,
  soil_moisture_pct DOUBLE PRECISION,
  light_lux DOUBLE PRECISION,
  light_status TEXT
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_recorded_at
  ON public.sensor_readings (recorded_at DESC);

ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.sensor_readings;
CREATE POLICY "Allow all for anon" ON public.sensor_readings
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.plants (
  sample_code TEXT PRIMARY KEY,
  grp TEXT NOT NULL CHECK (grp IN ('A', 'B'))
);

INSERT INTO public.plants (sample_code, grp) VALUES
  ('A1', 'A'), ('A2', 'A'), ('A3', 'A'), ('A4', 'A'), ('A5', 'A'),
  ('B1', 'B'), ('B2', 'B'), ('B3', 'B'), ('B4', 'B'), ('B5', 'B')
ON CONFLICT (sample_code) DO NOTHING;

ALTER TABLE public.plants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.plants;
CREATE POLICY "Allow all for anon" ON public.plants
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.growth (
  id BIGSERIAL PRIMARY KEY,
  sample_code TEXT NOT NULL REFERENCES public.plants (sample_code) ON DELETE CASCADE,
  hst INTEGER NOT NULL CHECK (hst >= 0),
  height_cm DOUBLE PRECISION NOT NULL CHECK (height_cm >= 0),
  leaf_count INTEGER NOT NULL CHECK (leaf_count >= 0),
  measured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (sample_code, hst)
);

ALTER TABLE public.growth ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.growth;
CREATE POLICY "Allow all for anon" ON public.growth
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.group_growth (
  id BIGSERIAL PRIMARY KEY,
  grp TEXT NOT NULL CHECK (grp IN ('A', 'B')),
  hst INTEGER NOT NULL CHECK (hst >= 0),
  height_cm DOUBLE PRECISION NOT NULL CHECK (height_cm >= 0),
  leaf_count DOUBLE PRECISION NOT NULL CHECK (leaf_count >= 0),
  n_measured INTEGER NOT NULL DEFAULT 5 CHECK (n_measured >= 1),
  measured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (grp, hst)
);

ALTER TABLE public.group_growth ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.group_growth;
CREATE POLICY "Allow all for anon" ON public.group_growth
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.harvest (
  sample_code TEXT PRIMARY KEY REFERENCES public.plants (sample_code) ON DELETE CASCADE,
  fresh_weight_g DOUBLE PRECISION NOT NULL CHECK (fresh_weight_g >= 0),
  harvested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.harvest ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.harvest;
CREATE POLICY "Allow all for anon" ON public.harvest
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.observations (
  id BIGSERIAL PRIMARY KEY,
  grp TEXT NOT NULL CHECK (grp IN ('A', 'B')),
  observed_date DATE NOT NULL,
  air_temp_c DOUBLE PRECISION,
  air_humidity_pct DOUBLE PRECISION,
  rainfall_mm DOUBLE PRECISION CHECK (rainfall_mm IS NULL OR rainfall_mm >= 0),
  pest_notes TEXT,
  event_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.observations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.observations;
CREATE POLICY "Allow all for anon" ON public.observations
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.analysis_results (
  parameter TEXT PRIMARY KEY,
  mean_a DOUBLE PRECISION,
  sd_a DOUBLE PRECISION,
  mean_b DOUBLE PRECISION,
  sd_b DOUBLE PRECISION,
  diff DOUBLE PRECISION,
  diff_pct DOUBLE PRECISION,
  shapiro_p_a DOUBLE PRECISION,
  shapiro_p_b DOUBLE PRECISION,
  levene_p DOUBLE PRECISION,
  test_used TEXT NOT NULL,
  p_value DOUBLE PRECISION NOT NULL,
  effect_type TEXT NOT NULL,
  effect_size DOUBLE PRECISION NOT NULL,
  significant BOOLEAN NOT NULL,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.analysis_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON public.analysis_results;
CREATE POLICY "Allow all for anon" ON public.analysis_results
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
