create table if not exists public.user_ayah_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null check (surah_number between 1 and 114),
  ayah_number smallint not null check (ayah_number between 1 and 286),
  status text not null default 'learning' check (status in ('learning','memorized','revision_needed')),
  memorized_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, surah_number, ayah_number)
);
create table if not exists public.user_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null check (surah_number between 1 and 114),
  ayah_number smallint not null check (ayah_number between 1 and 286),
  note text,
  created_at timestamptz not null default now(),
  primary key (user_id, surah_number, ayah_number)
);
create table if not exists public.user_revision_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null check (surah_number between 1 and 114),
  ayah_number smallint not null check (ayah_number between 1 and 286),
  revision_type text not null default 'sabqi' check (revision_type in ('sabaq','sabqi','manzil')),
  result text not null check (result in ('strong','needs_practice','not_remembered')),
  revised_at timestamptz not null default now()
);
alter table public.user_ayah_progress enable row level security;
alter table public.user_bookmarks enable row level security;
alter table public.user_revision_records enable row level security;
revoke all on public.user_ayah_progress, public.user_bookmarks, public.user_revision_records from anon;
grant select, insert, update, delete on public.user_ayah_progress, public.user_bookmarks, public.user_revision_records to authenticated;
drop policy if exists "Users manage own ayah progress" on public.user_ayah_progress;
create policy "Users manage own ayah progress" on public.user_ayah_progress for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage own bookmarks" on public.user_bookmarks;
create policy "Users manage own bookmarks" on public.user_bookmarks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage own revision records" on public.user_revision_records;
create policy "Users manage own revision records" on public.user_revision_records for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index if not exists user_ayah_progress_user_status_idx on public.user_ayah_progress(user_id, status);
create index if not exists user_revision_records_user_date_idx on public.user_revision_records(user_id, revised_at desc);