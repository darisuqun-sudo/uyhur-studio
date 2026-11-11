-- ==============================================================================
-- Aqil Hub (ئاقىل سەھنە) — Supabase Database Architecture & Schema
-- Project: https://supabase.com/dashboard/project/fbnmzulbezwwwobjohup
-- ==============================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. Profiles Table (ئەزالار ئۇچۇرى جەدۋىلى)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  username text unique,
  full_name text,
  avatar_url text,
  role text default 'user' check (role in ('admin', 'user', 'moderator')),
  is_active boolean default true,
  generations_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Model Configurations Table (سۈنئىي ئىدراك مودېل تەڭشەكلىرى جەدۋىلى)
create table if not exists public.model_configs (
  id uuid primary key default uuid_generate_v4(),
  category text unique not null, -- 'chat', 'translate', 'image', 'video', 'tts', 'stt', 'ocr', 'writer', 'marketing'
  model_id text not null,
  provider text not null default 'openrouter',
  is_active boolean default true,
  temperature numeric default 0.7,
  max_tokens integer default 2048,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Generations & Audit History Table (ھاسىللاش ۋە چاقىرىش تارىخ خاتىرىسى)
create table if not exists public.generation_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  category text not null,
  title text,
  input_payload jsonb,
  output_result text,
  model_used text not null,
  provider text,
  latency_ms integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Visitors Traffic & Analytics Table (زىيارەتچىلەر ئېقىمى ۋە ستاتىستىكا)
create table if not exists public.visitors_analytics (
  id uuid primary key default uuid_generate_v4(),
  page_path text not null,
  referrer text,
  user_agent text,
  ip_hash text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. System Key-Value Settings (سىستېما تەڭشەكلىرى)
create table if not exists public.system_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Seed Initial Default Models
insert into public.model_configs (category, model_id, provider, description)
values
  ('chat', 'google/gemini-3.8-flash', 'openrouter', 'ئاقىل پاراڭ فلاجىمان مودېلى'),
  ('translate', 'google/gemini-3.8-flash', 'openrouter', 'كۆپ تىللىق كەسپىي تەرجىمە مودېلى'),
  ('image', 'google/gemini-3.8-flash', 'openrouter', 'رەسىم ۋە سەنئەت ھاسىللاش ماتورى'),
  ('video', 'google/gemini-3.8-flash', 'openrouter', 'ئادەمسىز كىنولۇق ئىلان فىلىمى سېنارىيەسى'),
  ('ocr', 'google/gemini-3.8-flash', 'openrouter', 'ھۆججەت ۋە سۈرەت تېكىستى ئېلىش (Vision OCR)'),
  ('writer', 'google/gemini-3.8-flash', 'openrouter', 'ئىملا تۈزىتىش ۋە بەدىئىي يېزىقچىلىق'),
  ('marketing', 'google/gemini-3.8-flash', 'openrouter', 'TikTok ۋە تور دۇكىنى ئىلان قېلىپلىرى'),
  ('stt', 'google/gemini-3.8-flash', 'openrouter', 'نۇتۇقنى تېكىستكە ئايلاندۇرۇش'),
  ('tts', 'google/gemini-3.8-flash', 'openrouter', 'تېكىستنى ئاۋازغا ئايلاندۇرۇش')
on conflict (category) do nothing;

-- 8. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.generation_history enable row level security;
alter table public.model_configs enable row level security;
alter table public.visitors_analytics enable row level security;
alter table public.system_settings enable row level security;

-- 9. Hardened Production Row Level Security (RLS) Policies
-- Helper function to check if current user is an administrator
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile trigger when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, username, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 9.1 Profiles Security (Strict Isolation: users can only read their own profile, admins can read all)
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id and (role = 'user' or public.is_admin()));

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()))
    or public.is_admin()
  );

-- 9.2 Generation History Security (Strict User Isolation)
drop policy if exists "Users can view their own generations" on public.generation_history;
create policy "Users can view their own generations"
  on public.generation_history for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can insert their own generations" on public.generation_history;
create policy "Users can insert their own generations"
  on public.generation_history for insert
  with check (auth.uid() = user_id or user_id is null);

drop policy if exists "Users can delete their own generations" on public.generation_history;
create policy "Users can delete their own generations"
  on public.generation_history for delete
  using (auth.uid() = user_id or public.is_admin());

-- 9.3 Model Configs Security
drop policy if exists "Model configs are readable by everyone" on public.model_configs;
create policy "Model configs are readable by everyone"
  on public.model_configs for select
  using (true);

drop policy if exists "Only admins can modify model configs" on public.model_configs;
create policy "Only admins can modify model configs"
  on public.model_configs for all
  using (public.is_admin());

-- 9.4 Visitors Analytics Security
drop policy if exists "Visitors log insert allowed" on public.visitors_analytics;
create policy "Visitors log insert allowed"
  on public.visitors_analytics for insert
  with check (true);

drop policy if exists "Only admins can view analytics" on public.visitors_analytics;
create policy "Only admins can view analytics"
  on public.visitors_analytics for select
  using (public.is_admin());

-- 9.5 System Settings Security
drop policy if exists "System settings viewable by everyone" on public.system_settings;
create policy "System settings viewable by everyone"
  on public.system_settings for select
  using (true);

drop policy if exists "Only admins can modify system settings" on public.system_settings;
create policy "Only admins can modify system settings"
  on public.system_settings for all
  using (public.is_admin());
