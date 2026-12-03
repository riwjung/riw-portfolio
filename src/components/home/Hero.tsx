import Image from "next/image";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";
import TextType from "../TextType";

export function Hero({
  lang,
  dict,
  profile,
}: {
  lang: Locale;
  dict: Dictionary;
  profile: Profile;
}) {
  return (
    <section aria-labelledby="hero-title" className="bg-bg-end">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 pt-10 pb-20 md:pt-22 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-16 lg:gap-y-6">
        <div className="flex min-w-0 flex-col gap-6 lg:self-end">
          <p className="hidden font-mono text-sm tracking-wide text-orange-text lg:block">
            {dict["hero.kicker"]}
          </p>
          <div>
            <p className="mb-1.5 text-xl font-medium text-muted">{dict["hero.greeting"]}</p>
            <h1
              id="hero-title"
              className="font-display text-[clamp(18px,6.5vw,44px)] whitespace-nowrap lg:text-[clamp(32px,3.65vw,52px)] leading-[1.04] font-bold tracking-tight"
            >
              {profile.name} <span className="text-orange-text">({profile.nickname})</span>
            </h1>
          </div>
          <p className="text-center font-display text-[clamp(32px,4.5vw,52px)] leading-tight font-bold lg:text-left">
            <span className="inline-block">I design</span>{" "}
            <TextType
              as="span"
              className="min-w-[8ch] text-left text-orange-text"
              text="and build."
              loop
              typingSpeed={75}
              pauseDuration={1500}
              deletingSpeed={50}
              cursorStyle="underscore"
            />
          </p>
        </div>
        <div className="flex justify-center p-7 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="relative aspect-[3/4] w-[300px] max-w-full">
            <div
              aria-hidden="true"
              className="absolute top-7 -right-7 -bottom-7 left-7 rounded-[28px] bg-indigo"
            />
            <div
              aria-hidden="true"
              className="absolute -top-4.5 -left-4.5 size-23 rounded-[22px] border-3 border-orange"
            />
            <Image
              src={profile.photo}
              alt={dict["hero.photoAlt"]}
              width={365}
              height={487}
              preload
              sizes="300px"
              className="relative size-full rounded-[28px] object-cover"
            />
            <p className="absolute bottom-10 -left-3 flex items-center gap-2.5 rounded-[14px] border border-line bg-surface px-4 py-2.5 text-sm leading-tight font-semibold shadow-badge sm:-left-9">
              <b className="font-display text-2xl text-orange-text">{profile.badge.value}</b>
              <span className="max-w-32">{profile.badge.label[lang]}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          <p className="max-w-xl text-lg text-muted md:text-[19px]">{profile.tagline[lang]}</p>
          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <a
              href="#projects"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-5.5 font-semibold text-on-orange"
            >
              {dict["hero.viewProjects"]} <span aria-hidden="true">→</span>
            </a>
            <a
              href={profile.cv}
              download
              className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-5.5 font-semibold"
            >
              {dict["cta.cv"]}
            </a>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted">
            <li>{profile.location[lang]}</li>
            <li>
              {profile.role[lang]} @ {profile.org[lang]}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
