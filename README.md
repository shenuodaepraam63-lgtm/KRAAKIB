# Karakeeb 🧸 — متجر هاند ميد ثنائي اللغة

Bilingual (AR/EN) handmade storefront + admin dashboard for **Karakeeb**.
Orders are completed on **WhatsApp**; payment is **cash on delivery**.

## Stack

| Layer                 | Tech                                                                 |
| --------------------- | -------------------------------------------------------------------- |
| Framework             | Next.js 16 (App Router, Turbopack)                                   |
| Language              | TypeScript (strict)                                                  |
| Styling               | Tailwind CSS 4 + shadcn/ui pattern + `tw-animate-css`                |
| Animation             | Framer Motion                                                        |
| State                 | Zustand (persisted cart + favorites)                                 |
| Forms / validation    | React Hook Form · Zod                                                |
| i18n                  | next-intl (ar default, RTL)                                          |
| Data / auth / storage | Supabase (PostgREST, Auth, Storage, RLS)                             |
| Icons                 | Lucide React                                                         |
| Fonts                 | Lateef + Cairo (AR) · Cormorant Garamond + Manrope (EN), self-hosted |

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase keys
npm run dev
```

Open http://localhost:3000 → redirects to `/ar`.

## Environment variables

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=ar

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=            # server-only, never import in client code

WHATSAPP_BUSINESS_NUMBER=201552992003
```

## Project structure

```
src/
├── app/
│   ├── [locale]/            # localized storefront (ar | en)
│   │   ├── shop · category/[slug] · product/[slug]
│   │   ├── cart · favorites · about · contact · policies
│   ├── admin/               # non-localized, cookie-authenticated dashboard
│   │   ├── login
│   │   └── (dashboard)/      # overview · products · categories · content · settings
│   └── api/                  # route handlers (REST/JSON)
│       ├── products · checkout
│       └── admin/*           # products, categories, banners, testimonials, settings, upload
├── components/{ui,layout,storefront,cart,favorites,admin}
├── features/auth/            # server actions (sign-in / sign-out)
├── server/
│   ├── services/             # business logic (catalog, settings, checkout, stats)
│   ├── integrations/supabase # public / server / admin clients
│   ├── validators/           # Zod schemas
│   └── auth.ts               # requireAdmin guard
├── stores/                   # Zustand
├── i18n/                     # routing, navigation, request config
└── types/
messages/{ar,en}.json         # all UI copy
```

## Database

Tables: `products`, `categories`, `product_images`, `site_settings`, `banners`,
`testimonials`, `admin_profiles`, `whatsapp_clicks`.

- RLS is enabled on every table.
- Public role: **read only** published products/categories/banners/testimonials.
- Admins (`admin_profiles` + `is_admin()`): full CRUD.
- Storage bucket `product-images` is public-read, admin-write, 5 MB limit, image MIME only.

## Admin dashboard

`/admin` — no public registration. Access requires an account in
`auth.users` **and** a matching row in `admin_profiles`.

Owner account:

- email: `kraakib033@gmail.com` (a real Supabase Auth user)
- password: **never committed.** The owner sets it in Supabase
  (Authentication → Users → Reset password) or from `/admin/security`.
  This repository is public, so no credential may live in the docs.
- `public.admin_profiles` row with `role = 'owner'` — being a Supabase user is
  not enough on its own; the profile row is what grants admin access.

Login takes email + password. Verification is done by
`public.verify_admin_credentials()` (bcrypt in Postgres), which joins
`auth.users` to `admin_profiles`, so it only ever returns a real admin. The
session is a signed `HttpOnly` cookie (`ADMIN_SESSION_SECRET`), so `/admin`
keeps working even when Supabase Auth is unavailable.

## WhatsApp checkout flow

1. Cart lives in `localStorage` (Zustand persist).
2. `POST /api/checkout` re-validates every line against the database:
   price, availability and active status are **never** trusted from the client.
3. The server builds a formatted bilingual order message and returns a `wa.me` link.
4. The client opens it and shows the disclaimer: _opening WhatsApp does not confirm the order_.

## Scripts

```bash
npm run dev     # dev server
npm run build   # production build
npm run start   # serve production build
```

## Deployment

1. Push to GitHub, import the repo in Vercel.
2. Add the env vars above (Production + Preview).
3. Set `NEXT_PUBLIC_SITE_URL` to the real domain and add it to Supabase → Auth → URL configuration.
4. Redeploy.

## Notes

When Supabase is unreachable (e.g. offline sandbox preview), the storefront
falls back to a local mirror of the seeded catalog (`src/lib/fallback-data.ts`)
so pages still render. Admin writes always require a live database.

## تشخيص مشاكل الدخول للوحة الإدارة

لو ظهرت رسالة «بيانات الدخول غير صحيحة» وهي فعلاً صح:

1. **الأغلب أن السيرفر مش قادر يوصل Supabase** — الرسالة بقت بتفرّق بين الحالتين.
   لو ظهر «تعذّر الوصول لسيرفر قاعدة البيانات» فالباسورد سليم والمشكلة في الشبكة،
   والسطر الصغير تحت الرسالة بيوضح السبب (`fetch failed`, `ENOTFOUND`, …).
2. تأكد إن `NEXT_PUBLIC_SUPABASE_URL` على Vercel هو رابط المشروع نفسه
   (`https://jxvdxzlytxfsojsitqde.supabase.co`) مش رابط الموقع، وإن
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` موجود، وبعدها اعمل **Redeploy**
   (متغيّرات `NEXT_PUBLIC_*` بتتقرأ وقت البناء).
3. في Supabase → Authentication → Users تأكد إن الحساب `kraakib033@gmail.com`
   مش محظور ومؤكد الإيميل.

### تغيير باسورد الأدمن بأمان
استخدم الـ endpoint `/api/admin/auth/password` (متاح بعد الدخول)، أو من
Supabase Dashboard → Authentication → Users → Reset password.
عمود `auth.users.encrypted_password` مش بيتمس مباشرة لأن الهاشات القديمة
بتفضل صالحة والـ GoTrue بيعمل cache.
