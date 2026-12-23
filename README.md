# HifzNexa

A free, account-based self-Hifz companion for children and adults. No teacher or academy management.

## Stack
- Next.js 15 + TypeScript
- Supabase Auth + PostgreSQL + Row Level Security
- Tailwind CSS
- Urdu, English and Arabic UI foundation

## Supabase connection
The core schema is applied to the Supabase project. The SQL snapshot is in `supabase/migrations/202612240001_hifznexa_core.sql`.

Set these environment variables in your local `.env.local` (never commit real keys):
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
Use only the publishable key in the browser. Never expose a Supabase secret/service-role key.

In Supabase Authentication URL Configuration, set the Site URL to your Codespaces forwarded app URL while testing, and add the local and Codespaces callback/redirect URLs that you actually use. Update these when the forwarded URL changes.

## Run directly from GitHub (Codespaces)
1. Open the repository: https://github.com/HifzNexa/HifzNexa
2. Select **Code → Codespaces → Create codespace on main**.
3. In the Codespace terminal, create `.env.local` and add the Supabase URL and publishable key from your Supabase project settings.
4. The devcontainer installs dependencies and starts the app. Open forwarded port **3000** to use HifzNexa.
5. For manual start: `npm run dev -- --hostname 0.0.0.0`.

The Codespaces environment is the live development preview; it may stop when the Codespace is stopped. GitHub Actions separately runs typecheck and production build on pushes and pull requests.

## Current data model
Profiles, user settings, Surahs, Ayat, translations, Hifz progress, revision records, daily plans/activity, bookmarks, audio preferences and reminders. Personal tables are protected by owner-scoped Row Level Security. Quran reference data is read-only to authenticated users.

## Feature status
Implemented app routes include Quran reader, Hifz tracker, daily planner, self-test, progress and settings. These screens require verified Quran source data to be loaded before the reader and self-test can be used meaningfully.

## Quran content and audio
Do not ship placeholder or unverified Quran text. Populate Surahs, Ayat, translations and audio references only from verified sources with appropriate licensing. Validate ayah numbering and Juz mapping before launch. Audio reciters and translations require their own licensing checks.

## Local development
```bash
npm install
npm run dev
npm run typecheck
npm run build
```
