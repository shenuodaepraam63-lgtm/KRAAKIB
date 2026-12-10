# Agent notes

- All database access goes through `src/server/services/*`; route handlers only
  validate + authorize + delegate.
- Never import `@/server/integrations/supabase/admin` or `SUPABASE_SECRET_KEY`
  into client components.
- Public pages read with the publishable key under RLS and fall back to
  `src/lib/fallback-data.ts` when Supabase is unreachable.
- UI copy lives in `messages/ar.json` and `messages/en.json` (keep keys in sync).
- Prices are integers in EGP; never format currency by hand — use `formatPrice`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
