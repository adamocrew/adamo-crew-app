-- Run this in Supabase SQL Editor (Database → SQL Editor → New query)

-- Profiles table (created automatically on first Google login)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  full_name text,
  avatar_url text,
  role text default 'athlete' check (role in ('coach', 'athlete')),
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Profiles: users can read their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Profiles: users can update their own profile
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Profiles: allow insert on signup
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Coach can view all profiles
create policy "Coach can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'coach'
    )
  );


-- RPE Logs table
create table if not exists public.rpe_logs (
  id uuid default gen_random_uuid() primary key,
  athlete_id uuid references auth.users on delete cascade,
  athlete_email text,
  athlete_name text,
  session_name text,
  rpe integer check (rpe between 1 and 10),
  notes text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.rpe_logs enable row level security;

-- Athletes can insert their own logs
create policy "Athletes can insert own logs"
  on public.rpe_logs for insert
  with check (auth.uid() = athlete_id);

-- Athletes can view their own logs
create policy "Athletes can view own logs"
  on public.rpe_logs for select
  using (auth.uid() = athlete_id);

-- Coach can view ALL logs
create policy "Coach can view all logs"
  on public.rpe_logs for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'coach'
    )
  );

-- Add coach_id column to rpe_logs for coach dashboard filtering
alter table public.rpe_logs add column if not exists coach_id uuid;
