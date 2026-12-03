import { FaFileArrowDown, FaGithub, FaLine, FaLinkedin, FaRegEnvelope } from "react-icons/fa6";
import { loadProfile } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { EmailButton } from "./EmailButton";

export function SocialBar({ lang }: { lang: Locale }) {
  const { cv, contacts } = loadProfile();
  const dict = getDictionary(lang);
  const tile =
    "grid size-10 place-items-center rounded-full text-lg hover:bg-panel hover:text-indigo focus-visible:outline-indigo";
  return (
    <nav
      aria-label={lang === "th" ? "ช่องทางติดต่อและ CV" : "Social links and CV"}
      className="social-rail fixed right-2 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center rounded-full border border-line-strong bg-bg p-1 text-text shadow-badge"
    >
      <a className={tile} href={cv} download aria-label={dict["cta.cv"]} title={dict["cta.cv"]}>
        <FaFileArrowDown />
      </a>
      <EmailButton
        parts={contacts.email.split("@")}
        label={dict["footer.email"]}
        note={dict["footer.noscript"]}
        className={tile}
      >
        <FaRegEnvelope />
      </EmailButton>
      {(
        [
          [contacts.github, "GitHub", FaGithub],
          [contacts.linkedin, "LinkedIn", FaLinkedin],
          [`https://line.me/ti/p/~${encodeURIComponent(contacts.line)}`, "LINE", FaLine],
        ] as const
      ).map(([href, label, Icon]) => (
        <a
          key={label}
          className={tile}
          href={href}
          aria-label={label}
          title={label}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon />
        </a>
      ))}
    </nav>
  );
}
