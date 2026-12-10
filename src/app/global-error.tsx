"use client";

import { useEffect } from "react";

/**
 * Reached only when the root layout itself fails, so next-intl and the design
 * tokens are unavailable. Copy is therefore inlined and bilingual.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      `[global error${error.digest ? ` ${error.digest}` : ""}]`,
      error.message
    );
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#faf8f4",
          color: "#1f1b16",
          fontFamily:
            "Cairo, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: 24,
        }}
      >
        <main style={{ maxWidth: 460, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>
            حصلت مشكلة عندنا إحنا
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.9, color: "#6b6259", marginTop: 12 }}>
            الخطأ وصل لفريق كراكيب وهنصلحه. جرّبي تحديث الصفحة بعد شوية.
          </p>
          <p
            style={{ fontSize: 13, lineHeight: 1.8, color: "#8b8177", direction: "ltr" }}
          >
            Something broke on our side. The team has been notified.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: 20,
              padding: "10px 22px",
              borderRadius: 999,
              border: "none",
              background: "#1f1b16",
              color: "#faf8f4",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            جرّبي تاني · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
