import Image from "next/image";
import { FaLinkedin, FaLock } from "react-icons/fa6";
import { EmailButton } from "@/components/EmailButton";
import type { Dictionary } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

const columns = ["grid-cols-1", "grid-cols-2", "grid-cols-3"];

/**
 * Stands in for the details of a locked case study: blurred previews of the
 * project's images behind a prompt to get in touch. `previews` are tiny data
 * URLs from blurPreview, never the original files.
 */
export function LockedDetails({
  dict,
  contacts,
  previews,
}: {
  dict: Dictionary;
  contacts: Profile["contacts"];
  previews: string[];
}) {
  return (
    <section
      aria-labelledby="locked-title"
      className="relative isolate grid min-h-88 place-items-center overflow-hidden rounded-[20px] border border-line bg-band px-6 py-12 text-center text-surface"
    >
      {previews.length ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-20 grid gap-1 ${columns[Math.min(previews.length, 3) - 1]}`}
        >
          {previews.map((src) => (
            <div key={src} className="relative overflow-hidden">
              <Image
                src={src}
                alt=""
                fill
                sizes="33vw"
                className="scale-125 object-cover blur-xl"
              />
            </div>
          ))}
        </div>
      ) : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-band/75" />
      <div className="flex max-w-lg flex-col items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-14 place-items-center rounded-full border border-surface/40 bg-band/60"
        >
          <FaLock className="size-6" />
        </span>
        <h2
          id="locked-title"
          className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-bold"
        >
          {dict["case.lockedTitle"]}
        </h2>
        <p className="text-lg text-band-muted">{dict["case.lockedBody"]}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <EmailButton
            parts={contacts.email.split("@")}
            label={dict["contact.email"]}
            note={dict["footer.noscript"]}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-5.5 font-semibold text-on-orange"
          />
          <a
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-surface/40 bg-band/60 px-5.5 font-semibold text-surface"
            href={contacts.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin aria-hidden="true" />
            {dict["footer.linkedin"]}
            <span className="sr-only">{dict["case.newTab"]}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
