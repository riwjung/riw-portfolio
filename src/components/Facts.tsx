import type { Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

export function Facts({ lang, facts }: { lang: Locale; facts: Profile["facts"] }) {
  return (
    <dl className="flex min-w-0 flex-[1_1_400px] flex-col gap-3">
      {facts.map((fact) => (
        <div
          key={fact.label.en}
          className="flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-2xl border border-line bg-surface px-5 py-4"
        >
          <dt className="text-sm text-muted">{fact.label[lang]}</dt>
          <dd className="font-semibold">{fact.value[lang]}</dd>
        </div>
      ))}
    </dl>
  );
}
