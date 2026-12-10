import Link from "next/link";
import { Type, Image as ImageIcon, MessageSquareQuote, FolderOpen } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";

const CARDS = [
  {
    href: "/admin/content/texts",
    Icon: Type,
    title: "نصوص الموقع",
    body: "كل كلام الموقع: الهيرو، الأقسام، من نحن، اتصلي بنا، السياسات.",
  },
  {
    href: "/admin/content/banners",
    Icon: ImageIcon,
    title: "الصور والبانرات",
    body: "صورة الهيرو، صور الجاليري، وبانرات الكولكشن — ارفع وغيّر الترتيب.",
  },
  {
    href: "/admin/content/testimonials",
    Icon: MessageSquareQuote,
    title: "آراء العملاء",
    body: "أضف رأي جديد أو اخفي رأي قديم.",
  },
  {
    href: "/admin/content/media",
    Icon: FolderOpen,
    title: "مكتبة الصور",
    body: "كل الصور المرفوعة، انسخ رابطها واستخدمه في أي مكان.",
  },
];

export default function AdminContentPage() {
  return (
    <div>
      <PageHeader
        title="إدارة المحتوى"
        description="كل جزء في الموقع بتقدر تغيّره من هنا — مفيش حاجة متثبتة في الكود."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {CARDS.map(({ href, Icon, title, body }) => (
          <Link
            key={href}
            href={href}
            className="group border-line hover:shadow-soft flex flex-col gap-3 rounded-xl border bg-white p-5 transition hover:-translate-y-0.5"
          >
            <span className="bg-turquoise-soft text-ink flex size-10 items-center justify-center rounded-xl">
              <Icon className="size-5" />
            </span>
            <div>
              <h2 className="text-ink text-[15px] font-semibold">{title}</h2>
              <p className="text-muted mt-1 text-[12px] leading-relaxed">{body}</p>
            </div>
            <span className="text-teddy mt-auto text-[11px] font-semibold tracking-widest uppercase group-hover:underline">
              افتح
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
