import Link from "next/link";

/**
 * Reached only when a URL matches no locale segment at all, so next-intl is
 * unavailable and the copy is inlined. Mirrors the storefront palette.
 */
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 14,
          padding: 24,
          textAlign: "center",
          fontFamily: "Cairo, ui-sans-serif, system-ui, sans-serif",
          background: "#faf8f4",
          color: "#1f1b16",
        }}
      >
        <h1 style={{ fontSize: 44, margin: 0, fontWeight: 600 }}>404</h1>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>
          الصفحة مش موجودة — Page not found
        </p>
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "#6b6259",
            maxWidth: 380,
            lineHeight: 1.9,
          }}
        >
          يمكن الرابط قديم أو الحاجة اتشالت. تعالي نشوف اللي موجود في المتجر.
        </p>
        <Link
          href="/ar"
          style={{
            marginTop: 8,
            background: "#1f1b16",
            color: "#faf8f4",
            padding: "10px 24px",
            borderRadius: 999,
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          الرجوع للرئيسية
        </Link>
      </body>
    </html>
  );
}
