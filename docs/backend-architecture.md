# Karakeeb backend architecture

The storefront and admin UI stay in Next.js. Database and Storage operations that used to run directly from Next server modules now go through authenticated Supabase Edge Functions; the Supabase service-role JWT is only sent server-to-server and is never exposed to browser code.

## Edge Functions

All functions use Supabase JWT verification. Requests from Next.js use `SUPABASE_SERVICE_ROLE_KEY` as the bearer token and the public key as `apikey`.

- `kraakib-public`: public storefront reads for categories, products, product detail, settings, banners, testimonials, and backend health.
- `kraakib-api`: checkout only. It re-prices lines, validates stock, creates the WhatsApp message, persists the order, and enforces the per-client order quota.
- `kraakib-data`: allowlisted table/RPC gateway used by the admin routes and server services. It restricts tables, operations, columns, filters, query size, and RPC names.
- `kraakib-storage`: upload/list/delete gateway for the `product-images` bucket.
- `kraakib-auth`: privileged admin password update. The Next route checks the signed admin session before calling it.

## Limits and credentials

The Next API proxy applies shared Supabase-backed quotas to incoming API routes. Checkout is limited to three attempts per client per ten minutes in both the proxy and checkout function. The server deployment needs `SUPABASE_SERVICE_ROLE_KEY` in addition to the publishable and secret keys. Never prefix it with `NEXT_PUBLIC_` or use it from client components.

## Remaining Supabase Auth traffic

Supabase Auth session operations (`getUser`, `signInWithPassword`, `signOut`) remain in the Next server because they establish and refresh the browser's auth cookies. Table reads/writes and privileged password updates are routed through the backend functions.
