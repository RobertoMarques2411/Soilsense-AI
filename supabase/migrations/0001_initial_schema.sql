-- ============================================================================
-- SoilSense AI — Initial Production PostgreSQL Schema & Row Level Security
-- ============================================================================
-- Review carefully before applying with `supabase db push` or SQL Editor.
-- Every user-owned table enforces strict Row Level Security via auth.uid().
-- Public reference catalogs (crops, learning_articles) are read-only for users.
-- Never store plaintext passwords or API secrets in application tables.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Soil Explorer',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'id', 'tet')),
  country text,
  region text,
  experience_level text not null default 'beginner' check (experience_level in ('beginner', 'intermediate', 'experienced')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Automatically initialize profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'Soil Explorer'),
    case
      when (new.raw_user_meta_data ->> 'preferred_language') in ('en', 'id', 'tet')
        then new.raw_user_meta_data ->> 'preferred_language'
      else 'en'
    end
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. User Preferences
-- ---------------------------------------------------------------------------
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'en' check (language in ('en', 'id', 'tet')),
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  measurement_units text not null default 'metric' check (measurement_units in ('metric', 'imperial')),
  notification_preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Gardens & Garden Plants
-- ---------------------------------------------------------------------------
create table if not exists public.gardens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text default '',
  country text,
  region text,
  garden_type text not null default 'backyard'
    check (garden_type in ('backyard', 'raised_bed', 'container', 'small_plot', 'community', 'other')),
  growing_medium text default '',
  area_size numeric(10, 2) check (area_size is null or area_size > 0),
  area_unit text not null default 'm2' check (area_unit in ('m2', 'ft2', 'pots')),
  sunlight_exposure text not null default 'unknown'
    check (sunlight_exposure in ('full_sun', 'partial_shade', 'low_light', 'unknown')),
  notes text default '',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gardens_user_id on public.gardens(user_id);

create trigger trg_gardens_updated_at
  before update on public.gardens
  for each row execute function public.handle_updated_at();

create table if not exists public.garden_plants (
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.gardens(id) on delete cascade,
  crop_id text,
  custom_name text not null,
  planting_date date,
  growth_stage text,
  status text not null default 'unknown'
    check (status in ('thriving', 'needs_attention', 'struggling', 'unknown')),
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_garden_plants_garden_id on public.garden_plants(garden_id);

-- ---------------------------------------------------------------------------
-- 4. Soil Readings (NULL = not measured, never zero-filled)
-- ---------------------------------------------------------------------------
create table if not exists public.soil_readings (
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.gardens(id) on delete cascade,
  reading_date timestamptz not null default now(),
  soil_ph numeric(4, 2) check (soil_ph is null or (soil_ph >= 0 and soil_ph <= 14)),
  nitrogen numeric(10, 2) check (nitrogen is null or nitrogen >= 0),
  phosphorus numeric(10, 2) check (phosphorus is null or phosphorus >= 0),
  potassium numeric(10, 2) check (potassium is null or potassium >= 0),
  electrical_conductivity numeric(8, 3) check (electrical_conductivity is null or electrical_conductivity >= 0),
  soil_moisture numeric(5, 2) check (soil_moisture is null or (soil_moisture >= 0 and soil_moisture <= 100)),
  soil_temperature numeric(5, 2),
  soil_texture text,
  organic_matter numeric(5, 2) check (organic_matter is null or (organic_matter >= 0 and organic_matter <= 100)),
  drainage text,
  compaction text,
  sunlight_hours numeric(4, 1) check (sunlight_hours is null or (sunlight_hours >= 0 and sunlight_hours <= 24)),
  measurement_source text not null default 'user_observation'
    check (measurement_source in ('user_observation', 'home_test', 'sensor', 'laboratory', 'estimated', 'unknown')),
  source_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_soil_readings_garden_id on public.soil_readings(garden_id);

create trigger trg_soil_readings_updated_at
  before update on public.soil_readings
  for each row execute function public.handle_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Soil Analyses
-- ---------------------------------------------------------------------------
create table if not exists public.soil_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garden_id uuid not null references public.gardens(id) on delete cascade,
  soil_reading_id uuid references public.soil_readings(id) on delete set null,
  analysis_method text not null check (analysis_method in ('rule_based', 'hybrid_ai', 'ai_assisted')),
  input_snapshot jsonb not null,
  structured_result jsonb not null,
  limitations text not null,
  model_identifier text,
  created_at timestamptz not null default now()
);

create index if not exists idx_soil_analyses_user_id on public.soil_analyses(user_id);
create index if not exists idx_soil_analyses_garden_id on public.soil_analyses(garden_id);

-- ---------------------------------------------------------------------------
-- 6. Plant Diagnoses & Private Images
-- ---------------------------------------------------------------------------
create table if not exists public.plant_diagnoses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garden_id uuid references public.gardens(id) on delete set null,
  garden_plant_id uuid references public.garden_plants(id) on delete set null,
  crop_name text not null,
  symptoms jsonb not null default '[]'::jsonb,
  symptom_duration text,
  environmental_context jsonb not null default '{}'::jsonb,
  watering_pattern text,
  structured_result jsonb not null,
  limitations text not null,
  model_identifier text,
  created_at timestamptz not null default now()
);

create index if not exists idx_plant_diagnoses_user_id on public.plant_diagnoses(user_id);

create table if not exists public.diagnosis_images (
  id uuid primary key default gen_random_uuid(),
  diagnosis_id uuid not null references public.plant_diagnoses(id) on delete cascade,
  storage_path text not null,
  original_filename text,
  media_type text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. Crops Catalog (public read-only reference data)
-- ---------------------------------------------------------------------------
create table if not exists public.crops (
  id text primary key,
  scientific_name text not null,
  crop_group text not null check (crop_group in ('fruiting', 'leafy', 'root', 'legume', 'herb', 'allium', 'other')),
  source_name text,
  source_url text,
  source_status text not null default 'requires_local_validation'
    check (source_status in ('verified_reference', 'general_reference', 'requires_local_validation', 'unverified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crop_translations (
  crop_id text not null references public.crops(id) on delete cascade,
  language_code text not null check (language_code in ('en', 'id', 'tet')),
  common_name text not null,
  description text not null default '',
  growing_notes text default '',
  primary key (crop_id, language_code)
);

create table if not exists public.crop_requirements (
  id uuid primary key default gen_random_uuid(),
  crop_id text not null unique references public.crops(id) on delete cascade,
  ph_min numeric(4, 2),
  ph_max numeric(4, 2),
  temperature_min numeric(5, 2),
  temperature_max numeric(5, 2),
  moisture_requirement text check (moisture_requirement in ('low', 'moderate', 'high')),
  light_requirement text check (light_requirement in ('full_sun', 'partial_shade', 'flexible')),
  drainage_requirement text check (drainage_requirement in ('well_drained', 'moderate', 'tolerant')),
  source_name text,
  source_url text,
  applicability_notes text
);

create table if not exists public.crop_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  crop_id text not null references public.crops(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, crop_id)
);

-- ---------------------------------------------------------------------------
-- 8. Action Plans
-- ---------------------------------------------------------------------------
create table if not exists public.action_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garden_id uuid references public.gardens(id) on delete set null,
  title text not null,
  description text default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed', 'cancelled')),
  due_date date,
  source_analysis_id uuid references public.soil_analyses(id) on delete set null,
  tasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_action_plans_user_id on public.action_plans(user_id);

create trigger trg_action_plans_updated_at
  before update on public.action_plans
  for each row execute function public.handle_updated_at();

-- ---------------------------------------------------------------------------
-- 9. AI Assistant Conversations & Messages
-- ---------------------------------------------------------------------------
create table if not exists public.assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_assistant_conversations_user_id on public.assistant_conversations(user_id);

create table if not exists public.assistant_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.assistant_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  language_code text not null default 'en' check (language_code in ('en', 'id', 'tet')),
  created_at timestamptz not null default now()
);

create index if not exists idx_assistant_messages_conversation_id on public.assistant_messages(conversation_id);

-- ---------------------------------------------------------------------------
-- 10. Learning Articles (public read-only when published)
-- ---------------------------------------------------------------------------
create table if not exists public.learning_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null,
  source_name text,
  source_url text,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_article_translations (
  article_id uuid not null references public.learning_articles(id) on delete cascade,
  language_code text not null check (language_code in ('en', 'id', 'tet')),
  title text not null,
  summary text not null default '',
  content text not null default '',
  primary key (article_id, language_code)
);

-- ---------------------------------------------------------------------------
-- 11. User Feedback & Minimal AI Usage Operational Log
-- ---------------------------------------------------------------------------
create table if not exists public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  category text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  function_name text not null,
  model_identifier text,
  status text not null check (status in ('ok', 'rate_limited', 'error')),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_logs_user_created on public.ai_usage_logs(user_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.gardens enable row level security;
alter table public.garden_plants enable row level security;
alter table public.soil_readings enable row level security;
alter table public.soil_analyses enable row level security;
alter table public.plant_diagnoses enable row level security;
alter table public.diagnosis_images enable row level security;
alter table public.crops enable row level security;
alter table public.crop_translations enable row level security;
alter table public.crop_requirements enable row level security;
alter table public.crop_favorites enable row level security;
alter table public.action_plans enable row level security;
alter table public.assistant_conversations enable row level security;
alter table public.assistant_messages enable row level security;
alter table public.learning_articles enable row level security;
alter table public.learning_article_translations enable row level security;
alter table public.user_feedback enable row level security;
alter table public.ai_usage_logs enable row level security;

-- Profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- User preferences
create policy "prefs_select_own" on public.user_preferences for select using (auth.uid() = user_id);
create policy "prefs_insert_own" on public.user_preferences for insert with check (auth.uid() = user_id);
create policy "prefs_update_own" on public.user_preferences for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Gardens
create policy "gardens_all_own" on public.gardens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Garden plants (ownership via parent garden)
create policy "garden_plants_all_own" on public.garden_plants
  for all
  using (exists (select 1 from public.gardens g where g.id = garden_id and g.user_id = auth.uid()))
  with check (exists (select 1 from public.gardens g where g.id = garden_id and g.user_id = auth.uid()));

-- Soil readings (ownership via parent garden)
create policy "soil_readings_all_own" on public.soil_readings
  for all
  using (exists (select 1 from public.gardens g where g.id = garden_id and g.user_id = auth.uid()))
  with check (exists (select 1 from public.gardens g where g.id = garden_id and g.user_id = auth.uid()));

-- Soil analyses
create policy "soil_analyses_all_own" on public.soil_analyses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Plant diagnoses
create policy "plant_diagnoses_all_own" on public.plant_diagnoses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Diagnosis images (ownership via parent diagnosis)
create policy "diagnosis_images_all_own" on public.diagnosis_images
  for all
  using (exists (select 1 from public.plant_diagnoses d where d.id = diagnosis_id and d.user_id = auth.uid()))
  with check (exists (select 1 from public.plant_diagnoses d where d.id = diagnosis_id and d.user_id = auth.uid()));

-- Public read-only crop catalog
create policy "crops_public_read" on public.crops for select using (true);
create policy "crop_translations_public_read" on public.crop_translations for select using (true);
create policy "crop_requirements_public_read" on public.crop_requirements for select using (true);

-- Crop favorites
create policy "crop_favorites_all_own" on public.crop_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Action plans
create policy "action_plans_all_own" on public.action_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Assistant conversations & messages
create policy "assistant_conversations_all_own" on public.assistant_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "assistant_messages_all_own" on public.assistant_messages
  for all
  using (exists (select 1 from public.assistant_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.assistant_conversations c where c.id = conversation_id and c.user_id = auth.uid()));

-- Public read-only published learning articles
create policy "learning_articles_public_read" on public.learning_articles
  for select using (publication_status = 'published');

create policy "learning_article_translations_public_read" on public.learning_article_translations
  for select
  using (exists (select 1 from public.learning_articles a where a.id = article_id and a.publication_status = 'published'));

-- User feedback (insert allowed for authenticated users; read own only)
create policy "user_feedback_insert_own" on public.user_feedback
  for insert with check (auth.uid() is not null and (user_id is null or user_id = auth.uid()));
create policy "user_feedback_select_own" on public.user_feedback
  for select using (auth.uid() = user_id);

-- AI usage logs (read own only; writes happen server-side via service role)
create policy "ai_usage_logs_select_own" on public.ai_usage_logs
  for select using (auth.uid() = user_id);
