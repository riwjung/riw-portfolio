import type { Project } from "./schema";

type Section = NonNullable<Project["hiddenSections"]>[number];

/**
 * While true, every case-study page shows only the title, the summary and the
 * impact. Screenshots, the diagram, videos and the written details are replaced
 * by blurred previews and a contact prompt (decision D31). Set it to false to
 * publish the full case studies again.
 */
export const CASE_STUDIES_LOCKED = true;

/** The sections a locked case study does not render. */
export const LOCKED_SECTIONS: readonly Section[] = [
  "diagram",
  "application",
  "gallery",
  "videos",
  "problem",
  "features",
  "tech",
];
