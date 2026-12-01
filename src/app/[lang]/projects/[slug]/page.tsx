import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/projects/CategoryIcon";
import { loadProjects } from "@/lib/content";
import { getDictionary, localePath } from "@/lib/i18n";
import { categoryLabel, kindLabel, periodText, savingText } from "@/lib/project-view";
import { readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

type ProjectProps = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return loadProjects().map(({ slug }) => ({ slug }));
}

async function projectPageData({ params }: ProjectProps) {
  const { lang: raw, slug } = await params;
  const lang = readLocale(raw);
  const projects = loadProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index < 0) notFound();
  return {
    lang,
    project: projects[index],
    prev: projects[index - 1],
    next: projects[index + 1],
  };
}

export async function generateMetadata(props: ProjectProps) {
  const { lang, project } = await projectPageData(props);
  return buildPageMetadata({
    lang,
    path: `/projects/${project.slug}/`,
    title: project.title[lang],
    description: project.summary[lang],
  });
}

const sectionTitle = "font-display text-2xl font-bold";

export default async function ProjectPage(props: ProjectProps) {
  const { lang, project, prev, next } = await projectPageData(props);
  const dict = getDictionary(lang);
  const kind = kindLabel(project.kind, dict);
  const saving = project.impact.costSavingThbPerYear;
  const meta = [
    project.period ? periodText(project.period, lang, dict) : null,
    project.teams.length ? `${dict["case.teams"]}: ${project.teams.join(" · ")}` : null,
  ].filter(Boolean);
  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-12 px-5 py-14 md:py-20">
      <header className="flex flex-col gap-5">
        <Link
          href={localePath(lang, "/projects/")}
          className="inline-flex min-h-11 w-fit items-center font-semibold text-indigo hover:underline"
        >
          <span aria-hidden="true">←</span>&nbsp;{dict["case.back"]}
        </Link>
        <ul className="flex flex-wrap gap-2 text-xs font-semibold">
          <li className="rounded-full border border-line bg-surface px-3 py-1">
            {categoryLabel(project.category, dict)}
          </li>
          {kind ? <li className="rounded-full bg-band px-3 py-1 text-surface">{kind}</li> : null}
        </ul>
        <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.08] font-bold">
          {project.title[lang]}
        </h1>
        {meta.length ? <p className="font-mono text-sm text-muted">{meta.join(" · ")}</p> : null}
        <p className="text-lg text-muted md:text-xl">{project.summary[lang]}</p>
      </header>

      <div className="flex flex-wrap items-center gap-6 rounded-[20px] border border-line bg-surface p-6">
        <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-panel">
          <CategoryIcon category={project.category} />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-mono text-[13px] tracking-[0.08em] text-orange-text uppercase">
            {dict["case.impact"]}
          </h2>
          {saving !== null ? (
            <p className="font-display text-3xl font-bold text-orange-text">
              {savingText(dict, saving)}
            </p>
          ) : null}
          <p className="font-semibold">{project.impact.label[lang]}</p>
        </div>
      </div>

      <section aria-labelledby="problem-title" className="flex flex-col gap-3">
        <h2 id="problem-title" className={sectionTitle}>
          {dict["case.problem"]}
        </h2>
        <p className="text-lg text-muted">{project.problem[lang]}</p>
      </section>

      <section aria-labelledby="solution-title" className="flex flex-col gap-3">
        <h2 id="solution-title" className={sectionTitle}>
          {dict["case.solution"]}
        </h2>
        <p className="text-lg text-muted">{project.solution[lang]}</p>
      </section>

      {project.features.length ? (
        <section aria-labelledby="features-title" className="flex flex-col gap-4">
          <h2 id="features-title" className={sectionTitle}>
            {dict["case.features"]}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li
                key={feature.en}
                className="flex gap-3 rounded-2xl border border-line bg-surface px-5 py-4"
              >
                <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-orange" />
                <span>{feature[lang]}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.tech.length ? (
        <section aria-labelledby="tech-title" className="flex flex-col gap-4">
          <h2 id="tech-title" className={sectionTitle}>
            {dict["case.tech"]}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((item) => (
              <li
                key={item}
                className="rounded-full bg-panel px-3 py-1 text-[13px] font-medium text-indigo"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.links.length ? (
        <section aria-labelledby="links-title" className="flex flex-col gap-4">
          <h2 id="links-title" className={sectionTitle}>
            {dict["case.links"]}
          </h2>
          <ul className="flex flex-wrap gap-3">
            {project.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-5.5 font-semibold text-on-orange"
                >
                  {link.label[lang]} <span aria-hidden="true">↗</span>
                  <span className="sr-only">{dict["case.newTab"]}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav
        aria-label={dict["page.projects"]}
        className="grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={localePath(lang, `/projects/${prev.slug}/`)}
            className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5 hover:border-orange"
          >
            <span className="text-sm text-muted">← {dict["case.prev"]}</span>
            <span className="font-semibold">{prev.title[lang]}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={localePath(lang, `/projects/${next.slug}/`)}
            className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5 text-right hover:border-orange"
          >
            <span className="text-sm text-muted">{dict["case.next"]} →</span>
            <span className="font-semibold">{next.title[lang]}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
