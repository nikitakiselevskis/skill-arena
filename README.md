# Pulse Arena

Competitive skill games with live Supabase rankings. Play as a guest, or create an account to save scores, climb leaderboards, and build a public profile.

**Stack:** Next.js (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase · Zod

Repository: [github.com/nikitakiselevskis/skill-arena](https://github.com/nikitakiselevskis/skill-arena)

## Games

| Game | Goal | Better score |
| --- | --- | --- |
| Reaction | Five clean starts | Lower ms |
| Aim | Twenty targets | Lower time |
| Timing | Five center stops | Higher % |
| Multi Reaction | Ten clean starts | Lower average ms |
| Simon Says | Growing memory sequence | Higher steps |
| Quick Math | 30 seconds of arithmetic | Higher correct answers |

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Create a free [Supabase](https://supabase.com) project and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never put the `service_role` key in client-accessible env vars. Row Level Security is the authorization boundary.

4. Run migrations in the Supabase SQL editor, in order:

- `supabase/migrations/202607310001_pulse_arena.sql`
- `supabase/migrations/202607310002_phase1_games.sql`
- `supabase/migrations/202608010001_production_indexes.sql`

5. In **Authentication → URL Configuration**, allow `http://localhost:3000/auth/confirm` (and your production confirm URL when you deploy).

6. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Supabase env vars, guest play still works with local personal bests. Auth, profiles, server scores, and rankings show explicit configuration states.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm test` | Vitest unit tests |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Architecture notes

- Scores are validated with Zod (`src/lib/score-validation.ts`) before insert.
- Leaderboards use Postgres RPCs with period filters and personal-best helpers.
- Auth sessions are refreshed in `src/proxy.ts` (Next.js proxy / middleware equivalent).
- Game clients are dynamically imported so each game page only loads its own arena bundle.

## Contributing

- Use the issue templates for bugs and feature requests.
- Pull requests should follow `.github/PULL_REQUEST_TEMPLATE.md`.
- CI runs lint, typecheck, tests, and build on every PR.
- Dependabot and CodeQL keep dependencies and security scanning current.

See [ROADMAP.md](./ROADMAP.md) for planned features.
