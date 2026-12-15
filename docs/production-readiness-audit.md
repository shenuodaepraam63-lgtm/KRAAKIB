# Production-readiness audit

Audit date: 2026-12-15 (UTC)

## Executive summary

The production deployment corresponding to merge commit `4daf65e4c5d303151faf408cfb3b2c7bf6f6fa1c` is READY and promoted on Vercel. Supabase database, REST, Auth, and Storage report healthy; all five Edge Functions are ACTIVE with JWT verification enabled. Local TypeScript and production build checks pass, and `npm audit --omit=dev` reports zero vulnerabilities.

**Release caveat:** deployment readiness and build success are not end-to-end smoke tests. I could not verify the production-only environment-variable set without interpreting a truncated variable listing or reading secret values, and I did not submit checkout writes or consume production rate-limit quota. Treat checkout, rate limiting, and admin write flows as not yet production-smoke-tested.

## Verified

- Vercel deployment for main merge commit `4daf65e` is `READY`, `PROMOTED`; its build completed TypeScript checking and static generation.
- Supabase services `db`, `rest`, `auth`, and `storage`: `ACTIVE_HEALTHY`.
- Active Supabase Edge Functions with `verify_jwt=true`: `kraakib-api` v2, `kraakib-data` v2, `kraakib-public` v1, `kraakib-storage` v1, `kraakib-auth` v1.
- Live database contains `consume_api_rate_limit(text, integer, integer)` and `create_store_order(...)` with signatures matching the application calls. `create_store_order` returns a UUID and is security-definer with a fixed search path.
- Row-level security is enabled on all 17 observed public tables, including orders, order items, rate-limit buckets, products, and admin tables. This confirms RLS is enabled, not that every policy is correct.
- Local `npx tsc --noEmit`, `npm run build`, and `npm audit --omit=dev` pass.
- `npm run lint` now runs ESLint successfully; it reports 44 warnings, including unused values, a cart hook dependency warning, image alt text, and `any`/`@ts-nocheck` in Edge Function sources. These should be cleaned up; lint is not warning-free.

## Findings / follow-up before declaring fully production-smoke-tested

1. **Environment configuration not independently verified.** Vercel's environment-variable listing was truncated. No secret values were read. Verify that production and preview have the exact server-side variables documented in `.env.example`, especially the service-role credential used for authenticated Edge Function calls, and that it is never `NEXT_PUBLIC_*`.
2. **No live checkout or rate-limit acceptance test.** Do not run arbitrary real orders as a smoke test. Use a controlled test product/customer and approved test window, then verify a valid order is persisted and requests over the three-per-ten-minute checkout quota return 429. Verify reset/expiry and separate client buckets without relying on the same IP.
3. **No authenticated admin CRUD/upload/password-change smoke test.** Use a non-production test record and remove it after successful verification.
4. **Static lint warnings remain.** The main app and Edge Functions compile/build, but lint reports 44 warnings. Pay particular attention to cart hook dependencies and image accessibility.
5. **No browser-level visual/accessibility or cross-device test was run.** The production build alone cannot validate layout, navigation, localization, forms, or cart interactions in a real browser.

## Scope and safety

This audit did not read or disclose deployment secrets, alter production data, submit a real order, or deliberately consume production rate-limit counters. Findings above distinguish checks that passed from those that remain untested.
