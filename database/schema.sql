-- ═══════════════════════════════════════════════════════════════
--  Website Blueprint Builder — Supabase Database Schema
--  Run this in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users (handled by Supabase Auth, this is a profile table) ───────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email       TEXT,
  full_name   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- ─── Website Projects ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.website_projects (
  id                    UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id               UUID REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Business Info
  business_name         TEXT,
  business_type         TEXT,
  business_description  TEXT,
  location              TEXT,

  -- NEW: Replaces seo_keywords
  services_offered      TEXT[],          -- array of services
  customer_location     TEXT,            -- Local / City / Country / Global
  customer_city         TEXT,            -- populated when customer_location = 'City'
  target_customers      TEXT[],          -- array of customer types

  -- Goals & Structure
  website_goal          TEXT,
  pages                 TEXT[],
  features              TEXT[],

  -- Design
  design_styles         TEXT[],          -- multi-select (was single)
  color_mode            TEXT,            -- 'preset' | 'style-based' | 'custom'
  color_preset          TEXT,            -- preset palette name
  color_primary         TEXT,            -- hex
  color_secondary       TEXT,            -- hex
  color_tertiary        TEXT,            -- hex

  -- Platform
  platform_preference   TEXT DEFAULT 'Next.js',

  -- Brand
  brand_assets_available BOOLEAN DEFAULT FALSE,
  brand_personality      TEXT,
  tone_of_voice          TEXT,
  unique_selling_points  TEXT,
  business_goals         TEXT,
  seo_location           TEXT,
  competitors            TEXT,

  -- Inspiration Images (stored as JSON array of {url, tag, rank})
  inspiration_images    JSONB DEFAULT '[]'::jsonb,

  -- Generated Output
  generated_prompt      TEXT,

  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.website_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
  ON public.website_projects FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects"
  ON public.website_projects FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON public.website_projects FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON public.website_projects FOR DELETE USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER website_projects_updated_at
  BEFORE UPDATE ON public.website_projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Storage Bucket for Inspiration Images ───────────────────────────────────
-- Run separately in Supabase Dashboard → Storage → New Bucket
-- Name: blueprint-images
-- Public: false
-- File size limit: 10MB
-- Allowed types: image/jpeg, image/png, image/webp, image/gif

-- ─── Auto-create profile on signup ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
