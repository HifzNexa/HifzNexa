create table if not exists public.user_learning_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{"known":[],"completed":[],"quizCorrect":0,"quizTotal":0,"goal":5}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint user_learning_progress_object check (jsonb_typeof(progress) = 'object')
);
alter table public.user_learning_progress enable row level security;
drop policy if exists "Users can read own learning progress" on public.user_learning_progress;
create policy "Users can read own learning progress" on public.user_learning_progress
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own learning progress" on public.user_learning_progress;
create policy "Users can insert own learning progress" on public.user_learning_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own learning progress" on public.user_learning_progress;
create policy "Users can update own learning progress" on public.user_learning_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on public.user_learning_progress to authenticated;
