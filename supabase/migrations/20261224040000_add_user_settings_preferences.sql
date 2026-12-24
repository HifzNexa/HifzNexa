alter table public.user_settings
  add column if not exists preferences jsonb not null default '{}'::jsonb;

alter table public.user_settings
  drop constraint if exists user_settings_preferences_object;

alter table public.user_settings
  add constraint user_settings_preferences_object
  check (jsonb_typeof(preferences) = 'object');

comment on column public.user_settings.preferences is
  'Owner-scoped Quran reader, audio and voice practice preferences.';

