import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/projects/CategoryIcon";
import { LockedDetails } from "@/components/projects/LockedDetails";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { TechIcon } from "@/components/projects/TechIcon";
import { ZoomImage } from "@/components/projects/ZoomImage";
import { blurPreview } from "@/lib/blur-preview";
import { CASE_STUDIES_LOCKED, LOCKED_SECTIONS } from "@/lib/case-studies";
import { listProjectImages, listProjectVideos, loadProfile, loadProjects } from "@/lib/content";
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
  const images = listProjectImages(project.slug).filter(
    ({ file }) => !project.hiddenImages?.includes(file),
  );
  const visible = (section: NonNullable<typeof project.hiddenSections>[number]) =>
    !project.hiddenSections?.includes(section) &&
    !(CASE_STUDIES_LOCKED && LOCKED_SECTIONS.includes(section));
  const videos = listProjectVideos(project.slug);
  const diagramTitle = project.diagramTitle?.[lang] ?? "Use Case Diagram";
  const cover = images.find(({ file }) => file === project.heroImage) ?? images[0];
  const imagePath = (file: string) => `images/projects/${project.slug}/${file}`;
  // A locked page only references tiny blurred previews, never the original files.
  const coverSrc =
    cover && CASE_STUDIES_LOCKED ? await blurPreview(imagePath(cover.file)) : cover?.src;
  const previews = CASE_STUDIES_LOCKED
    ? await Promise.all(
        [
          ...(project.diagramImage
            ? [`images/diagrams/${project.slug}/${project.diagramImage}`]
            : []),
          ...images.filter((image) => image !== cover).map(({ file }) => imagePath(file)),
        ]
          .slice(0, 3)
          .map((path) => blurPreview(path)),
      )
    : [];
  const [primaryLink, ...otherLinks] = visible("links") ? project.links : [];
  const meta = [
    project.period ? periodText(project.period, lang, dict) : null,
    project.teams.length ? `${dict["case.teams"]}: ${project.teams.join(" · ")}` : null,
  ].filter(Boolean);
  return (
    <article aria-labelledby="project-title">
      <header className="relative isolate grid min-h-[clamp(18rem,34vw,30rem)] place-items-center overflow-hidden bg-band px-5 py-14 text-center text-surface">
        {coverSrc ? (
          <>
            <Image
              src={coverSrc}
              alt=""
              fill
              preload={!CASE_STUDIES_LOCKED}
              sizes="100vw"
              className={`-z-20 object-cover object-[center_35%] ${CASE_STUDIES_LOCKED ? "scale-110 blur-2xl" : ""}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-linear-to-b from-band/65 via-band/75 to-band/90"
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--color-indigo),transparent_75%)]"
          />
        )}
        <div className="flex w-full max-w-4xl flex-col items-center gap-5">
          <h1
            id="project-title"
            className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.08] font-bold text-balance break-words text-band-accent [text-shadow:0_2px_8px_var(--color-band),0_1px_3px_var(--color-band)]"
          >
            {project.title[lang]}
          </h1>
          {primaryLink ? (
            <a
              href={primaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-surface/60 bg-band/80 px-6 font-semibold text-surface transition-colors hover:border-orange hover:bg-orange hover:text-on-orange focus-visible:outline-surface motion-reduce:transition-none"
            >
              {primaryLink.label[lang]} <span aria-hidden="true">&#8599;</span>
              <span className="sr-only">{dict["case.newTab"]}</span>
            </a>
          ) : null}
        </div>
      </header>

      <div className="mx-auto flex max-w-4xl flex-col gap-12 px-5 py-9 md:py-12">
        <div className="flex flex-col gap-5">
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
          {meta.length ? <p className="font-mono text-sm text-muted">{meta.join(" · ")}</p> : null}
          {visible("overview") && (
            <>
              <h2 className={sectionTitle}>{lang === "en" ? "Overview" : "ภาพรวม"}</h2>
              <p className="whitespace-pre-line text-lg text-muted md:text-xl">
                {project.summary[lang]}
              </p>
            </>
          )}
        </div>

        {visible("impact") && (
          <>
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
          </>
        )}
        {CASE_STUDIES_LOCKED ? (
          <LockedDetails dict={dict} contacts={loadProfile().contacts} previews={previews} />
        ) : null}

        {visible("diagram") && (project.diagramDescription || project.diagramImage) ? (
          <section className="grid gap-4" aria-labelledby="diagram-title">
            <h2 id="diagram-title" className={sectionTitle}>
              {diagramTitle}
            </h2>
            {project.diagramDescription && (
              <p className="whitespace-pre-line text-muted">{project.diagramDescription[lang]}</p>
            )}
            {project.diagramImage && (
              <ZoomImage
                lang={lang}
                src={`/images/diagrams/${project.slug}/${project.diagramImage}`}
                width={1600}
                height={900}
                sizes="(min-width: 896px) 856px, 100vw"
                className="h-auto w-full rounded-2xl border border-line"
                alt={
                  project.diagramDescription?.[lang] ?? `${diagramTitle}: ${project.title[lang]}`
                }
              />
            )}
          </section>
        ) : null}

        {visible("application") && (
          <>
            <section aria-labelledby="application-title" className="grid gap-4">
              <h2 id="application-title" className={sectionTitle}>
                {lang === "en" ? "Application" : "แอปพลิเคชัน"}
              </h2>
              <p className="whitespace-pre-line text-lg text-muted">{project.solution[lang]}</p>
            </section>
          </>
        )}
        {visible("gallery") && images.length ? (
          <ProjectGallery
            lang={lang}
            labels={{
              region: dict["case.gallery"],
              carousel: dict["case.galleryCarousel"],
              slide: dict["case.gallerySlide"],
              previous: dict["case.galleryPrevious"],
              next: dict["case.galleryNext"],
              pause: dict["case.galleryPause"],
              play: dict["case.galleryPlay"],
              show: dict["case.galleryShow"],
            }}
            images={images.map((image, index) => {
              const caption = project.captions?.[image.file]?.[lang];
              return {
                src: image.src,
                width: image.width,
                height: image.height,
                caption,
                alt: caption ?? `${project.title[lang]}: ${dict["case.screenshot"]} ${index + 1}`,
              };
            })}
          />
        ) : null}

        {visible("videos") && videos.length ? (
          <section aria-labelledby="videos-title" className="flex flex-col gap-4">
            <h2 id="videos-title" className={sectionTitle}>
              {dict["case.videos"]}
            </h2>
            <div className="flex flex-col gap-6">
              {videos.map((video, index) => {
                const entry = project.videos?.[video.file];
                const caption = entry?.caption[lang];
                return (
                  <figure
                    key={video.src}
                    className="overflow-hidden rounded-[20px] border border-line bg-surface"
                  >
                    <video
                      controls
                      playsInline
                      preload="none"
                      muted={entry?.muted}
                      loop={entry?.muted}
                      poster={images[0]?.src}
                      width={video.width}
                      height={video.height}
                      aria-label={
                        caption ?? `${project.title[lang]}: ${dict["case.video"]} ${index + 1}`
                      }
                      className="block aspect-video w-full bg-panel"
                    >
                      <source src={video.src} type="video/mp4" />
                      {video.tracks.map((track) => (
                        <track
                          key={track.src}
                          kind="captions"
                          src={track.src}
                          srcLang={track.srclang}
                          label={track.label}
                          default={track.srclang === lang}
                        />
                      ))}
                    </video>
                    {caption ? (
                      <figcaption className="border-t border-line px-4 py-2.5 text-sm text-muted">
                        {caption}
                      </figcaption>
                    ) : null}
                  </figure>
                );
              })}
            </div>
          </section>
        ) : null}

        {visible("problem") && (
          <>
            <section aria-labelledby="problem-title" className="flex flex-col gap-3">
              <h2 id="problem-title" className={sectionTitle}>
                {dict["case.problem"]}
              </h2>
              <p className="text-lg text-muted">{project.problem[lang]}</p>
            </section>
          </>
        )}
        {visible("features") && project.features.length ? (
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
                  <span
                    aria-hidden="true"
                    className="mt-2 size-2 shrink-0 rounded-full bg-orange"
                  />
                  <span>{feature[lang]}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {visible("tech") && project.tech.length ? (
          <section aria-labelledby="tech-title" className="flex flex-col gap-4">
            <h2 id="tech-title" className={sectionTitle}>
              {dict["case.tech"]}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full bg-panel px-3 py-1 text-[13px] font-medium text-indigo"
                >
                  <TechIcon name={item} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {otherLinks.length ? (
          <section aria-labelledby="links-title" className="flex flex-col gap-4">
            <h2 id="links-title" className={sectionTitle}>
              {dict["case.links"]}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {otherLinks.map((link) => (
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

        {(CASE_STUDIES_LOCKED ? [] : (project.customSections ?? [])).map(
          ({ id, heading, body }) => (
            <section key={id} className="grid gap-3">
              <h2 className={sectionTitle}>{heading[lang]}</h2>
              <p className="whitespace-pre-line text-lg text-muted">{body[lang]}</p>
            </section>
          ),
        )}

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
      </div>
    </article>
  );
}
