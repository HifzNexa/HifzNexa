-- HifzNexa core schema. Applied to Supabase project oxqhvoxvbzwetflohosi.
-- Quran reference tables are read-only to signed-in users; personal records are owner-scoped.
create extension if not exists pgcrypto;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 preferred_language text not null default 'en' check (preferred_language in ('en','ur','ar')),
 date_of_birth date,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.user_settings (
 user_id uuid primary key references auth.users(id) on delete cascade,
 daily_new_ayah_target integer not null default 5 check (daily_new_ayah_target between 1 and 100),
 daily_revision_target integer not null default 10 check (daily_revision_target between 0 and 500),
 reminder_enabled boolean not null default false,
 reminder_time time,
 theme text not null default 'light' check (theme in ('light','dark','system')),
 updated_at timestamptz not null default now()
);
create table public.surahs (
 id smallint primary key check (id between 1 and 114),
 name_arabic text not null, name_english text not null, name_transliteration text,
 ayah_count smallint not null check (ayah_count > 0),
 revelation_type text check (revelation_type in ('meccan','medinan'))
);
create table public.ayahs (
 id bigint generated always as identity primary key,
 surah_id smallint not null references public.surahs(id),
 ayah_number smallint not null check (ayah_number > 0),
 juz_number smallint not null check (juz_number between 1 and 30),
 page_number smallint check (page_number between 1 and 604),
 text_uthmani text not null, text_simple text,
 unique(surah_id,ayah_number)
);
create table public.translations (
 id bigint generated always as identity primary key,
 ayah_id bigint not null references public.ayahs(id) on delete cascade,
 language text not null check (language in ('en','ur')),
 translator text not null, translation_text text not null,
 unique(ayah_id,language,translator)
);
create table public.hifz_progress (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 ayah_id bigint not null references public.ayahs(id) on delete cascade,
 status text not null default 'not_started' check(status in ('not_started','learning','memorized','revision_needed')),
 memorized_at timestamptz, confidence smallint check(confidence between 1 and 5),
 notes text, updated_at timestamptz not null default now(), unique(user_id,ayah_id)
);
create table public.revision_records (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 ayah_id bigint not null references public.ayahs(id) on delete cascade,
 revision_type text not null check(revision_type in ('sabaq','sabqi','manzil')),
 result text check(result in ('strong','needs_practice','not_remembered')),
 revised_at timestamptz not null default now(), notes text
);
create table public.daily_plans (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 plan_date date not null default current_date,
 new_ayat_target integer not null default 5 check(new_ayat_target between 0 and 500),
 sabqi_target integer not null default 10 check(sabqi_target between 0 and 1000),
 manzil_pages_target integer not null default 1 check(manzil_pages_target between 0 and 100),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(user_id,plan_date)
);
create table public.daily_activity (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 activity_date date not null default current_date,
 new_ayat_count integer not null default 0 check(new_ayat_count>=0),
 revision_count integer not null default 0 check(revision_count>=0),
 study_minutes integer not null default 0 check(study_minutes>=0),
 created_at timestamptz not null default now(), unique(user_id,activity_date)
);
create table public.bookmarks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 ayah_id bigint not null references public.ayahs(id) on delete cascade,
 note text, created_at timestamptz not null default now(), unique(user_id,ayah_id)
);
create table public.audio_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 reciter_id text, repeat_count integer not null default 3 check(repeat_count between 1 and 100),
 playback_speed numeric(3,2) not null default 1.00 check(playback_speed between 0.5 and 2.0),
 updated_at timestamptz not null default now()
);
create table public.reminders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 reminder_type text not null check(reminder_type in ('new_hifz','revision','general')),
 reminder_time time not null, timezone text not null default 'UTC',
 enabled boolean not null default true, created_at timestamptz not null default now()
);
create index ayahs_surah_idx on public.ayahs(surah_id,ayah_number);
create index ayahs_juz_idx on public.ayahs(juz_number);
create index hifz_progress_user_status_idx on public.hifz_progress(user_id,status);
create index revision_records_user_date_idx on public.revision_records(user_id,revised_at desc);
create index daily_activity_user_date_idx on public.daily_activity(user_id,activity_date desc);
create index bookmarks_user_idx on public.bookmarks(user_id);
do $$ declare t text; begin
 foreach t in array array['profiles','user_settings','surahs','ayahs','translations','hifz_progress','revision_records','daily_plans','daily_activity','bookmarks','audio_preferences','reminders']
 loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;
create policy profile_select_own on public.profiles for select to authenticated using((select auth.uid())=id);
create policy profile_update_own on public.profiles for update to authenticated using((select auth.uid())=id) with check((select auth.uid())=id);
create policy settings_owner on public.user_settings for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy surahs_read on public.surahs for select to authenticated using(true);
create policy ayahs_read on public.ayahs for select to authenticated using(true);
create policy translations_read on public.translations for select to authenticated using(true);
create policy hifz_owner on public.hifz_progress for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy revision_owner on public.revision_records for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy plans_owner on public.daily_plans for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy activity_owner on public.daily_activity for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy bookmarks_owner on public.bookmarks for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy audio_owner on public.audio_preferences for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy reminders_owner on public.reminders for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select on public.surahs,public.ayahs,public.translations to authenticated;
grant select,update on public.profiles to authenticated;
grant select,insert,update,delete on public.user_settings,public.hifz_progress,public.revision_records,public.daily_plans,public.daily_activity,public.bookmarks,public.audio_preferences,public.reminders to authenticated;
create function public.handle_new_hifznexa_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,display_name,preferred_language,date_of_birth)
 values(new.id,coalesce(new.raw_user_meta_data->>'display_name',''),
 case when new.raw_user_meta_data->>'preferred_language' in ('en','ur','ar') then new.raw_user_meta_data->>'preferred_language' else 'en' end,
 case when coalesce(new.raw_user_meta_data->>'date_of_birth','') ~ '^\\d{4}-\\d{2}-\\d{2}$' then (new.raw_user_meta_data->>'date_of_birth')::date else null end);
 insert into public.user_settings(user_id) values(new.id);
 insert into public.audio_preferences(user_id) values(new.id);
 return new;
end; $$;
revoke all on function public.handle_new_hifznexa_user() from public,anon,authenticated;
create trigger on_auth_user_created_hifznexa after insert on auth.users for each row execute function public.handle_new_hifznexa_user();
