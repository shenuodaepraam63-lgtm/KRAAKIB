import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";

export interface OccasionItem {
  title: string;
  body: string;
  href: string;
  tone: string;
}

/**
 * Occasion picker — five soft gradient cards, each one line of copy.
 */
export function OccasionGrid({ items }: { items: OccasionItem[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <Link
          key={item.title}
          href={item.href}
          className={`group relative flex min-h-[9.5rem] flex-col justify-between overflow-hidden rounded-[1.6rem] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(42,15,27,0.45)] ${item.tone}`}
        >
          <span className="text-ink text-[15px] leading-tight font-extrabold">
            {item.title}
          </span>
          <span className="text-ink-soft mt-2 block text-[11.5px] leading-relaxed">
            {item.body}
          </span>
          <span className="text-ink/70 mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase">
            <ArrowLeft className="size-3.5 transition group-hover:-translate-x-0.5 rtl:-scale-x-100" />
          </span>
        </Link>
      ))}
    </div>
  );
}
