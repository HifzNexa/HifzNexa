create table if not exists public.user_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  expiration_time bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_push_endpoint_length check (char_length(endpoint) between 1 and 2048),
  constraint user_push_p256dh_length check (char_length(p256dh) between 1 and 256),
  constraint user_push_auth_length check (char_length(auth) between 1 and 256)
);
create index if not exists user_push_subscriptions_user_id_idx on public.user_push_subscriptions(user_id);
alter table public.user_push_subscriptions enable row level security;
drop policy if exists "Users can view their own push subscriptions" on public.user_push_subscriptions;
create policy "Users can view their own push subscriptions" on public.user_push_subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create their own push subscriptions" on public.user_push_subscriptions;
create policy "Users can create their own push subscriptions" on public.user_push_subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own push subscriptions" on public.user_push_subscriptions;
create policy "Users can update their own push subscriptions" on public.user_push_subscriptions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their own push subscriptions" on public.user_push_subscriptions;
create policy "Users can delete their own push subscriptions" on public.user_push_subscriptions
  for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.user_push_subscriptions to authenticated;
