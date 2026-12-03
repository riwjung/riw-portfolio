import Image from "next/image";
import Link from "next/link";
import { Facts } from "@/components/Facts";
import { SectionHead } from "@/components/SectionHead";
import { type Dictionary, type Locale, localePath } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

export function AboutTeaser({
  lang,
  dict,
  profile,
}: {
  lang: Locale;
  dict: Dictionary;
  profile: Profile;
}) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="about-teaser mx-auto flex max-w-6xl flex-wrap gap-14 px-5 py-18 md:py-26"
    >
      <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-5">
        <div className="about-heading contents md:flex md:items-center md:gap-6">
          <SectionHead
            id="about-title"
            eyebrow={dict["home.aboutEyebrow"]}
            title={dict["home.aboutTitle"]}
          />
          <Image
            src="/images/about-riw.webp"
            alt={dict["hero.photoAlt"]}
            width={144}
            height={144}
            className="mx-auto size-36 about-portrait rounded-full object-cover object-[center_25%] md:mx-0"
          />
        </div>
        <p className="text-lg text-muted">{profile.bio[lang]}</p>
        <Link
          href={localePath(lang, "/about/")}
          className="inline-flex min-h-11 items-center font-semibold text-indigo hover:underline"
        >
          {dict["home.aboutMore"]}&nbsp;<span aria-hidden="true">→</span>
        </Link>
      </div>
      <Facts lang={lang} facts={profile.facts} />
    </section>
  );
}
