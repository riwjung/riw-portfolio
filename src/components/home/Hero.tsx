import Image from "next/image";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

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
    <section
      aria-labelledby="hero-title"
      className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-16 px-5 pt-14 pb-20 md:pt-22"
    >
      <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
        <p className="font-mono text-sm tracking-wide text-orange-text">{dict["hero.kicker"]}</p>
        <div>
          <p className="mb-1.5 text-xl font-medium text-muted">{dict["hero.greeting"]}</p>
          <h1
            id="hero-title"
            className="font-display text-[clamp(44px,6vw,80px)] leading-[1.04] font-bold tracking-tight"
          >
            {profile.name} <span className="text-orange-text">({profile.nickname})</span>
          </h1>
        </div>
        <p className="max-w-xl text-lg text-muted md:text-[19px]">{profile.tagline[lang]}</p>
        <div className="flex flex-wrap gap-3">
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
      <div className="flex flex-[0_1_360px] justify-center p-7">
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
    </section>
  );
}
