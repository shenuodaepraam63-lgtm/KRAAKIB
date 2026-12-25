import Image from "next/image";

export interface JourneyStep {
  title: string;
  body: string;
  image: string;
}

/**
 * "رحلة هديتك" — three numbered steps from the reference: photo, big index
 * number, short line. Numbers are decorative, order comes from the array.
 */
export function JourneyBand({
  eyebrow,
  title,
  subtitle,
  steps,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: JourneyStep[];
}) {
  return (
    <section className="section bg-cream-50">
      <div className="shell">
        <div className="mb-10 text-center md:mb-14">
          <p className="eyebrow mb-3">{eyebrow}</p>
          <h2 className="section-title">{title}</h2>
          <p className="text-muted mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="relative grid gap-6 md:grid-cols-3">
          <div
            aria-hidden
            className="border-line-strong absolute inset-x-[8%] top-[7.5rem] z-0 hidden border-t border-dashed md:block"
          />
          {steps.map((step, i) => (
            <article key={step.title} className="relative z-10">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem] bg-pink-soft shadow-[0_24px_60px_-44px_rgba(42,15,27,0.5)]">
                {step.image ? (
                  <Image
                    src={step.image}
                    alt={step.title}
                    fill
                    sizes="(max-width: 768px) 92vw, 31vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="relative mt-5 flex items-start gap-3 pe-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-700 text-[13px] font-extrabold text-cream shadow-[0_12px_26px_-14px_rgba(194,40,90,0.9)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-ink text-[15px] leading-tight font-extrabold">
                    {step.title}
                  </h3>
                  <p className="text-muted mt-1.5 text-[12.5px] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
