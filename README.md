# EquipAI

EquipAI is a mobile-first AI-powered EdTech PWA for Grade 6-8 classrooms in India, built with Next.js 14, Tailwind CSS, Supabase, and AI integrations for text, images, video, offline learning, and notifications.

## Stack

- Next.js 14 App Router + TypeScript
- Tailwind CSS
- Supabase Auth, Database, and Storage
- Anthropic Claude Haiku 4.5 for text and quizzes
- Cloudflare Workers AI for images
- ZSky AI for video
- `next-pwa` + IndexedDB + Web Push

## Setup

1. Copy `.env.example` to `.env.local`.
2. Fill in the Supabase, Anthropic, Cloudflare, ZSky, and VAPID keys.
3. Run the SQL in [supabase/schema.sql](C:\Users\Jasim Edarath\Documents\New project\equipai-temp\supabase\schema.sql).
4. Start the app with `npm run dev`.

## Notes

- AI routes gracefully fall back to demo responses if keys are missing.
- The current implementation includes scaffolded teacher and student flows, offline cache helpers, push APIs, and PWA install UX.
- Final production polish should include real Supabase queries in each page, final branding assets, and end-to-end notification scheduling.
