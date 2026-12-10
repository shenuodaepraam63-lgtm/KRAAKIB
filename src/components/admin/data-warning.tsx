import { AlertTriangle } from "lucide-react";

/**
 * Shown when a server component could not load data. The owner gets a clear
 * sentence and a pointer to the error inbox — never a raw database string.
 */
export function DataWarning({
  what = "البيانات",
  detail,
}: {
  what?: string;
  detail?: string | null;
}) {
  const cause = explain(detail);
  return (
    <div className="mb-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">
        <p className="font-medium">معرفناش نحمّل {what} دلوقتي.</p>
        <p className="leading-relaxed">{cause}</p>
        <p className="text-amber-800/80">
          التفاصيل الكاملة اتسجلت في «مشاكل الموقع» برقم مرجعي.
        </p>
      </div>
    </div>
  );
}

function explain(detail?: string | null) {
  if (!detail) return "حصل خطأ غير متوقع أثناء القراءة من قاعدة البيانات.";
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|network|timeout/i.test(detail))
    return "تعذّر الوصول لقاعدة البيانات — جرّبي تحديث الصفحة بعد شوية.";
  if (/relation .* does not exist|column .* does not exist/i.test(detail))
    return "فيه جدول أو خانة ناقصة في قاعدة البيانات.";
  if (/permission denied|row-level security|policy/i.test(detail))
    return "صلاحيات القراءة مش مظبوطة على الجدول ده.";
  if (/invalid api key|jwt/i.test(detail))
    return "مفتاح الاتصال بقاعدة البيانات مش صالح.";
  return "مشكلة في قاعدة البيانات منعت تحميل الصفحة.";
}
