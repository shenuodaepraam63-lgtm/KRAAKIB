# KRAAKIB STORE

متجر هاند ميد بسيط وجميل 🧸

**KRAAKIB Handmade** — منتجات يدوية بحب.

## التقنيات

- **Next.js 15** (App Router)
- **Tailwind CSS** (ألوان من اللوجو)
- **Zustand** (السلة)
- **Supabase** (جاهز للربط لاحقاً)
- **Vercel** (Hosting)
- طلب عبر **WhatsApp**

## التشغيل محلياً

```bash
npm install
cp .env.example .env.local
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000)

## الألوان (من اللوجو)

| اللون | الكود |
|-------|-------|
| Primary (داكن) | `#0B2C2F` |
| Accent (سيان) | `#4DE8E0` |
| Gold | `#E8C547` |
| Brown | `#A67C52` |
| Pink | `#F8A5C2` |

## الصفحات

- `/` — الرئيسية (Hero + الأكثر مبيعاً + منتجات جديدة)
- `/products` — كل المنتجات
- `/products/[id]` — تفاصيل المنتج
- `/cart` — السلة + طلب واتساب
- `/about` — من نحن

## الخطوات الجاية

1. ارفع اللوجو في `public/logo.png`
2. ربط Supabase وإنشاء جدول المنتجات
3. استبدال البيانات الوهمية بالمنتجات الحقيقية
4. Deploy على Vercel

## WhatsApp

الطلبات بتروح على: `+20 15 52992003`
