
-- MY PERSONAL GROWTH OS
-- Database setup for Supabase

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text default '',
  education text default 'Student',
  interests text default '',
  created_at timestamptz default now()
);

create table public.growth_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  activity text not null,
  category text not null check (
    category in (
      'Career Development',
      'Discipline & Consistency',
      'Knowledge & Learning',
      'Mental Growth & Confidence',
      'Financial Growth'
    )
  ),
  minutes integer default 0 check (minutes between 0 and 1440),
  difficulty text default 'Easy',
  completed boolean default false,
  notes text default '',
  created_at timestamptz default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (
    category in (
      'Career Development',
      'Discipline & Consistency',
      'Knowledge & Learning',
      'Mental Growth & Confidence',
      'Financial Growth'
    )
  ),
  description text default '',
  target_date date,
  status text default 'Not Started' check (
    status in ('Not Started', 'In Progress', 'Completed')
  ),
  created_at timestamptz default now()
);

-- Enable Row Level Security

alter table public.profiles enable row level security;
alter table public.growth_entries enable row level security;
alter table public.goals enable row level security;

-- Profiles policies

create policy "Users manage their own profiles"
on public.profiles
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Activity policies

create policy "Users manage their own activities"
on public.growth_entries
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Goals policies

create policy "Users manage their own goals"
on public.goals
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Helpful indexes

create index growth_entries_user_date_idx
on public.growth_entries(user_id, entry_date);

create index growth_entries_category_idx
on public.growth_entries(user_id, category);

create index goals_user_idx
on public.goals(user_id);
