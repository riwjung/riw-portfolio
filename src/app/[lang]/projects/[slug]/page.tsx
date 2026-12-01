import { notFound } from "next/navigation";
import { loadProject, loadProjects } from "@/lib/content";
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
  const project = loadProject(slug);
  if (!project) notFound();
  return { lang, path: `/projects/${slug}/`, title: project.title[lang] };
}

export async function generateMetadata(props: ProjectProps) {
  return buildPageMetadata(await projectPageData(props));
}

export default async function ProjectPage(props: ProjectProps) {
  const { title } = await projectPageData(props);
  return <h1 className="font-display text-4xl font-bold">{title}</h1>;
}
