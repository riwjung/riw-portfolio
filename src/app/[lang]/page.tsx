import Link from "next/link";
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { ContactBand } from "@/components/home/ContactBand";
import { Hero } from "@/components/home/Hero";
import { Stats } from "@/components/home/Stats";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ResumeSection } from "@/components/Resume";
import { SectionHead } from "@/components/SectionHead";
import {
  loadEducation,
  loadExperience,
  loadProfile,
  loadProjects,
  loadSkills,
} from "@/lib/content";
import { getDictionary, localePath } from "@/lib/i18n";
import { buildFilters, toCard } from "@/lib/project-view";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  return buildPageMetadata({ lang: readLocale((await params).lang), path: "/" });
}

export default async function Home({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  const dict = getDictionary(lang);
  const profile = loadProfile();
  const cards = loadProjects()
    .filter((project) => project.highlight)
    .map((project) => toCard(project, lang, dict));
  return (
    <>
      <Hero lang={lang} dict={dict} profile={profile} />
      <Stats lang={lang} dict={dict} stats={profile.stats} />
      <AboutTeaser lang={lang} dict={dict} profile={profile} />
      <ResumeSection
        lang={lang}
        dict={dict}
        cv={profile.cv}
        experience={loadExperience()}
        education={loadEducation()}
        skills={loadSkills()}
      />
      <section
        id="projects"
        aria-labelledby="projects-title"
        className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-18 md:py-26"
      >
        <SectionHead
          id="projects-title"
          eyebrow={dict["home.projectsEyebrow"]}
          title={dict["home.projectsTitle"]}
        >
          <Link
            href={localePath(lang, "/projects/")}
            className="inline-flex min-h-11 items-center font-semibold text-indigo hover:underline"
          >
            {dict["projects.viewAll"]}&nbsp;<span aria-hidden="true">→</span>
          </Link>
        </SectionHead>
        <ProjectGrid
          cards={cards}
          filters={buildFilters(cards, dict, { kinds: false })}
          filterLabel={dict["projects.filter"]}
          level={3}
        />
      </section>
      <ContactBand dict={dict} contacts={profile.contacts} />
    </>
  );
}
