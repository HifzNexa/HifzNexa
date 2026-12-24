-- Private Hifz journal. Each user can access only their own entries.
create table if not exists public.user_hifz_journal (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 entry_date date not null default current_date,
 title text not null default '',
 content text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists user_hifz_journal_user_date_idx on public.user_hifz_journal(user_id, entry_date desc);
alter table public.user_hifz_journal enable row level security;
drop policy if exists user_hifz_journal_owner on public.user_hifz_journal;
create policy user_hifz_journal_owner on public.user_hifz_journal
 for all to authenticated
 using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.user_hifz_journal to authenticated;
