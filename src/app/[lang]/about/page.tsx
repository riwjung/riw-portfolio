import Image from "next/image";
import { Facts } from "@/components/Facts";
import { EducationList, ExperienceList, SkillGroups } from "@/components/Resume";
import { loadEducation, loadExperience, loadProfile, loadSkills } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/about/",
    title: dict["page.about"],
    description: dict["meta.aboutDescription"],
  });
}

export default async function About({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  const dict = getDictionary(lang);
  const profile = loadProfile();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-18 px-5 py-14 md:py-20">
      <div className="flex flex-wrap items-start gap-14">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
          <h1 className="font-display text-[clamp(40px,5vw,64px)] leading-[1.05] font-bold">
            {dict["page.about"]}
          </h1>
          {profile.about.map((paragraph) => (
            <p key={paragraph.en} className="text-lg text-muted">
              {paragraph[lang]}
            </p>
          ))}
          <div>
            <a
              href={profile.cv}
              download
              className="inline-flex min-h-12 items-center rounded-full border border-line-strong bg-surface px-5.5 font-semibold text-on-orange transition-colors hover:border-orange hover:bg-orange focus-visible:border-orange focus-visible:bg-orange motion-reduce:transition-none"
            >
              {dict["resume.cv"]}
            </a>
          </div>
        </div>
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <Image
            src="/images/about-riw.webp"
            alt={dict["hero.photoAlt"]}
            width={365}
            height={365}
            sizes="(min-width: 768px) 340px, 100vw"
            className="mx-auto aspect-square w-36 about-portrait rounded-full object-cover object-[center_25%] md:w-60"
          />
          <Facts lang={lang} facts={profile.facts} />
        </div>
      </div>
      <section aria-labelledby="experience-title" className="flex flex-col gap-6">
        <h2 id="experience-title" className="font-display text-3xl font-bold">
          {dict["resume.experience"]}
        </h2>
        <ExperienceList lang={lang} items={loadExperience()} />
      </section>
      <section aria-labelledby="education-title" className="flex flex-col gap-6">
        <h2 id="education-title" className="font-display text-3xl font-bold">
          {dict["resume.education"]}
        </h2>
        <EducationList lang={lang} items={loadEducation()} heading="h3" />
      </section>
      <section aria-labelledby="skills-title" className="flex flex-col gap-6">
        <h2 id="skills-title" className="font-display text-3xl font-bold">
          {dict["resume.skills"]}
        </h2>
        <SkillGroups lang={lang} groups={loadSkills()} heading="h3" />
      </section>
    </div>
  );
}
