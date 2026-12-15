import { Snowflake, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ChristmasTree } from "@/components/storefront/christmas-tree";
import { SantaBear } from "@/components/storefront/santa-bear";

const LIGHT_STRING = [
  { left: "8%", delay: "0s", color: "#f1ce7c" },
  { left: "20%", delay: "1.1s", color: "#60c6c9" },
  { left: "34%", delay: "0.5s", color: "#efb7c7" },
  { left: "50%", delay: "1.7s", color: "#fff1cf" },
  { left: "65%", delay: "0.2s", color: "#f1ce7c" },
  { left: "80%", delay: "1.3s", color: "#a8e2df" },
  { left: "92%", delay: "0.9s", color: "#f1ce7c" },
];

const SPARKS = [
  { top: "18%", right: "12%", size: "size-2.5", delay: "0.6s" },
  { top: "32%", left: "6%", size: "size-2", delay: "1.9s" },
  { top: "12%", left: "46%", size: "size-1.5", delay: "1.2s" },
  { top: "46%", right: "38%", size: "size-2", delay: "2.3s" },
];

export function ChristmasScene({ locale }: { locale: string }) {
  const isAr = locale === "ar";

  return (
    <section className="shell py-6 md:py-8" aria-labelledby="christmas-scene-title">
      <div className="winter-christmas-scene relative isolate overflow-hidden border px-5 py-7 md:px-10 md:py-9">
        {/* twinkle light string across the top */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-8" aria-hidden>
          {LIGHT_STRING.map((l, i) => (
            <span
              key={i}
              className="christmas-twinkle absolute size-1.5 rounded-full"
              style={{
                left: l.left,
                top: "6px",
                background: l.color,
                boxShadow: `0 0 6px 1px ${l.color}`,
                animationDelay: l.delay,
              }}
            />
          ))}
        </div>

        {/* warm glow behind the diorama */}
        <span className="christmas-glow pointer-events-none absolute inset-y-0 end-0 z-0 w-1/2" aria-hidden />

        <div className="relative z-10 grid items-center gap-7 md:grid-cols-[1fr_1.05fr] md:gap-8">
          <div className="max-w-md">
            <p className="eyebrow mb-3 flex items-center gap-2">
              <Snowflake className="size-3.5" aria-hidden />
              {isAr ? "أجواء كريسماس" : "Christmas atmosphere"}
            </p>
            <h2 id="christmas-scene-title" className="display-md text-ink">
              {isAr ? "كريسماس كراكيب" : "Christmas Karakeeb"}
            </h2>
            <p className="text-ink-soft mt-3 max-w-sm text-[13.5px] leading-relaxed md:text-sm">
              {isAr
                ? "الدبدوب جاهز يصاحبك — أجواء كريسماس تجهز الموسم كله."
                : "The crowned bear is ready to join you — a light Christmas mood for the whole season."}
            </p>
            <p className="text-ink-soft mt-3 max-w-sm text-[11px] leading-relaxed opacity-80 md:text-[12px]">
              {isAr
                ? "الثلج على الشاشة ومتغيّر الثيم الشتوي — كله بيدكِ في الإعدادات."
                : "Snowfall is on, the bear waves, and the trees twinkle — all toggled from Settings."}
            </p>
            <Link
              href="/shop"
              className="christmas-cta group mt-5 inline-flex items-center gap-2 border-b border-teal-800 pb-1 text-[10px] font-semibold tracking-[0.16em] uppercase transition hover:opacity-75"
            >
              {isAr ? "تسوّقي الشتاء" : "Shop winter favorites"}
              <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
            </Link>
          </div>

          {/* diorama: trees + Santa bear + sparkles */}
          <div className="christmas-diorama relative flex items-end justify-center">
            <ChristmasTree className="christmas-float h-24 w-auto shrink-0 sm:h-36 md:-me-10 md:h-56" />
            <SantaBear
              alt={isAr ? "الدبدوب — بابا نويل كراكيب" : "The crowned Santa bear"}
              className="christmas-float relative z-10 aspect-[506/676] h-44 w-auto sm:h-56 md:h-72"
            />
            <ChristmasTree className="christmas-float h-20 w-auto shrink-0 sm:h-28 md:-ms-10 md:h-44" />
            {SPARKS.map((s, i) => (
              <span
                key={i}
                className={`christmas-sparkle pointer-events-none absolute rounded-full bg-[#fff1cf] ${s.size}`}
                style={{
                  top: s.top,
                  ...(s.right ? { right: s.right } : { left: s.left }),
                  animationDelay: s.delay,
                  boxShadow: "0 0 5px 1px rgb(255 241 207 / 70%)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
