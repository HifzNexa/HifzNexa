# HifzNexa

A free, account-based self-Hifz companion for children and adults. No teacher or academy management.

## Stack
- Next.js + TypeScript
- Supabase Auth + PostgreSQL
- Tailwind CSS
- Urdu, English and Arabic interface

## Supabase
The core database schema has been applied to the connected Supabase project. See `supabase/migrations/202612240001_hifznexa_core.sql` for the schema snapshot.

Set these environment variables locally (never commit real keys):
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use the Supabase publishable key only. Never expose a secret/service-role key in browser code.

## Current data model
Profiles, user settings, Surahs, Ayat, translations, Hifz progress, revision records, daily plans/activity, bookmarks, audio preferences and reminders. Personal tables are protected by owner-scoped Row Level Security. Quran reference data is read-only to authenticated users.

## Quran content
Do not use placeholder or unverified Quran text in production. Populate Surahs, Ayat, translations and audio references from a verified source with appropriate licensing, and validate ayah numbering and Juz mapping before launch.

## Local development
```bash
npm install
npm run dev
```
