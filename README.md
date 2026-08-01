# Pulse Arena

A premium competitive mini-game platform built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/202607310001_pulse_arena.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local`.
4. In **Project Settings → API**, copy the project URL and publishable/anon key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-anon-key
```

Never use the `service_role` key in browser-accessible environment variables. Authorization is enforced with authenticated sessions and Row Level Security.

In **Authentication → URL Configuration**, allow `http://localhost:3000/auth/confirm`. Email confirmation can remain enabled. For local-only testing, it may be disabled under the Email provider settings.

## Local development

Node.js and npm are required.

```bash
npm install
npm run dev -- --hostname 0.0.0.0
```

Open [http://localhost:3000](http://localhost:3000).

Without Supabase environment variables, guest games continue to work and save personal bests locally. Authentication, profiles, server scores, and rankings show explicit configuration states.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
