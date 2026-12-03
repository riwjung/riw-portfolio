import { FaEnvelope, FaGithub, FaLine, FaLinkedin } from "react-icons/fa6";
import { EmailButton } from "@/components/EmailButton";
import type { Dictionary } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

const ghost =
  "inline-flex min-h-12 items-center gap-2 rounded-full border border-surface/40 px-5.5 font-semibold text-surface";

export function ContactBand({
  dict,
  contacts,
}: {
  dict: Dictionary;
  contacts: Profile["contacts"];
}) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="px-5 pb-26">
      <div className="contact-glass relative mx-auto flex max-w-[1136px] flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[28px] bg-band px-6 py-10 text-surface sm:px-14 sm:py-16">
        <span aria-hidden="true" className="contact-orbit">
          <FaEnvelope />
        </span>
        <div className="relative flex min-w-0 flex-[1_1_480px] flex-col gap-3.5">
          <p className="font-mono text-[13px] tracking-[0.08em] text-band-accent uppercase">
            {dict["home.contactEyebrow"]}
          </p>
          <h2
            id="contact-title"
            className="font-display text-[clamp(30px,3.6vw,44px)] leading-[1.1] font-bold"
          >
            {dict["contact.title"]}
          </h2>
          <p className="max-w-[520px] text-lg text-band-muted">{dict["contact.body"]}</p>
        </div>
        <div className="relative flex flex-wrap items-center gap-3">
          <EmailButton
            parts={contacts.email.split("@")}
            label={dict["contact.email"]}
            note={dict["footer.noscript"]}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-5.5 font-semibold text-on-orange"
          />
          <a className={ghost} href={contacts.linkedin} target="_blank" rel="noopener noreferrer">
            <FaLinkedin aria-hidden="true" />
            {dict["footer.linkedin"]}
          </a>
          <a className={ghost} href={contacts.github} target="_blank" rel="noopener noreferrer">
            <FaGithub aria-hidden="true" />
            {dict["footer.github"]}
          </a>
          <p className="inline-flex min-h-12 items-center gap-2 rounded-full border border-surface/40 px-5.5 font-semibold">
            <FaLine aria-hidden="true" />
            {dict["footer.line"]}: {contacts.line}
          </p>
        </div>
      </div>
    </section>
  );
}
