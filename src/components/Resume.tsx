import { SectionHead } from "@/components/SectionHead";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Education, Experience, Skills } from "@/lib/schema";

const dateClass = (current: boolean) =>
  `font-mono text-[13px] ${current ? "text-orange-text" : "text-muted"}`;

export function ExperienceList({ lang, items }: { lang: Locale; items: Experience }) {
  return (
    <ol className="ml-2 flex flex-col gap-8 border-l-2 border-line">
      {items.map((item) => (
        <li key={item.id} className="relative pl-7">
          <span
            aria-hidden="true"
            className={`absolute top-1 -left-[9px] size-4 rounded-full border-3 border-surface ${item.current ? "bg-orange" : "bg-indigo"}`}
          />
          <p className={dateClass(item.current)}>{item.date[lang]}</p>
          <h4 className="mt-1 text-[19px] font-semibold">{item.role[lang]}</h4>
          <p className="text-muted">{item.org[lang]}</p>
          {item.highlights.map((line) => (
            <p key={line.en} className="mt-2 text-[15px] text-muted">
              {line[lang]}
            </p>
          ))}
        </li>
      ))}
    </ol>
  );
}

export function EducationList({
  lang,
  items,
  heading,
}: {
  lang: Locale;
  items: Education;
  heading: "h3" | "h4";
}) {
  const Heading = heading;
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li key={item.id} className="rounded-2xl border border-line bg-bg px-5 py-4.5">
          <p className={dateClass(item.current)}>{item.date[lang]}</p>
          <Heading className="mt-1 font-semibold">{item.degree[lang]}</Heading>
          <p className="text-[15px] text-muted">{item.school[lang]}</p>
        </li>
      ))}
    </ul>
  );
}

export function SkillGroups({
  lang,
  groups,
  heading,
}: {
  lang: Locale;
  groups: Skills;
  heading: "h3" | "h4";
}) {
  const Heading = heading;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
      {groups.map((group) => (
        <div
          key={group.group.en}
          className="flex flex-col gap-3.5 rounded-2xl border border-line bg-bg p-5.5"
        >
          <Heading className="font-semibold">{group.group[lang]}</Heading>
          <ul className="flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li
                key={item}
                className="rounded-full bg-panel px-3 py-1 text-[13px] font-medium text-indigo"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ResumeSection({
  lang,
  dict,
  cv,
  experience,
  education,
  skills,
}: {
  lang: Locale;
  dict: Dictionary;
  cv: string;
  experience: Experience;
  education: Education;
  skills: Skills;
}) {
  return (
    <section id="resume" aria-labelledby="resume-title" className="border-y border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-5 py-18 md:py-26">
        <SectionHead
          id="resume-title"
          eyebrow={dict["home.resumeEyebrow"]}
          title={dict["home.resumeTitle"]}
        >
          <a
            href={cv}
            download
            className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-5.5 font-semibold"
          >
            {dict["resume.cv"]}
          </a>
        </SectionHead>
        <div className="flex flex-wrap gap-14">
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
            <h3 className="font-display text-2xl font-semibold">{dict["resume.experience"]}</h3>
            <ExperienceList lang={lang} items={experience} />
          </div>
          <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-6">
            <h3 className="font-display text-2xl font-semibold">{dict["resume.education"]}</h3>
            <EducationList
              lang={lang}
              items={education.filter((item) => item.featured)}
              heading="h4"
            />
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <h3 className="font-display text-2xl font-semibold">{dict["resume.skills"]}</h3>
          <SkillGroups lang={lang} groups={skills} heading="h4" />
        </div>
      </div>
    </section>
  );
}
