import type { IconType } from "react-icons";
import {
  FaBriefcase,
  FaCircleInfo,
  FaGraduationCap,
  FaLanguage,
  FaLocationDot,
  FaMugHot,
} from "react-icons/fa6";
import type { Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

const factIcons: Record<string, IconType> = {
  "Based in": FaLocationDot,
  Now: FaBriefcase,
  Studying: FaGraduationCap,
  Languages: FaLanguage,
  "Off the keyboard": FaMugHot,
};

export function Facts({ lang, facts }: { lang: Locale; facts: Profile["facts"] }) {
  return (
    <dl className="flex min-w-0 flex-[1_1_400px] flex-col gap-3">
      {facts.map((fact) => {
        const Icon = factIcons[fact.label.en] ?? FaCircleInfo;
        return (
          <div
            key={fact.label.en}
            className="flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-2xl border border-line bg-surface px-5 py-4"
          >
            <dt className="flex items-center gap-2 text-sm text-muted">
              <Icon aria-hidden="true" className="text-indigo" />
              {fact.label[lang]}
            </dt>
            <dd className="font-semibold">{fact.value[lang]}</dd>
          </div>
        );
      })}
    </dl>
  );
}
