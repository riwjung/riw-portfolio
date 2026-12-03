import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { loadProjects } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { buildFilters, toCard } from "@/lib/project-view";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/projects/",
    title: dict["page.projects"],
    description: dict["meta.projectsDescription"],
  });
}

export default async function Projects({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  const dict = getDictionary(lang);
  const cards = loadProjects().map((project) => toCard(project, lang, dict));
  return (
    <div className="projects-page mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 md:py-20">
      <div className="flex max-w-3xl flex-col gap-4">
        <h1 className="font-display text-[clamp(40px,5vw,64px)] leading-[1.05] font-bold">
          {dict["page.projects"]}
        </h1>
        <p className="text-lg text-muted">{dict["projects.intro"]}</p>
      </div>
      <ProjectGrid
        cards={cards}
        filters={buildFilters(cards, dict, { kinds: true })}
        filterLabel={dict["projects.filter"]}
        level={2}
      />
    </div>
  );
}
