import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

export function Stats({
  lang,
  dict,
  stats,
}: {
  lang: Locale;
  dict: Dictionary;
  stats: Profile["stats"];
}) {
  return (
    <section aria-label={dict["stats.label"]} className="border-y border-line bg-surface">
      <dl className="mx-auto grid max-w-6xl grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-7 px-5 py-9">
        {stats.map((stat) => (
          <div key={stat.value} className="flex flex-col-reverse">
            <dt className="text-[15px] text-muted">{stat.label[lang]}</dt>
            <dd className="mb-1.5 font-display text-[44px] leading-none font-bold text-orange-text">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
