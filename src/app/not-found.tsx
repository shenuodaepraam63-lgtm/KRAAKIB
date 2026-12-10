import Link from "next/link";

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
          gap: 16,
          fontFamily: "system-ui, sans-serif",
          background: "#FFF0CC",
          color: "#00343C",
        }}
      >
        <h1 style={{ fontSize: 48, margin: 0 }}>404</h1>
        <p style={{ margin: 0, opacity: 0.7 }}>الصفحة غير موجودة — Page not found</p>
        <Link
          href="/ar"
          style={{
            background: "#00343C",
            color: "#FFF0CC",
            padding: "10px 24px",
            borderRadius: 999,
            textDecoration: "none",
          }}
        >
          العودة للرئيسية
        </Link>
      </body>
    </html>
  );
}
