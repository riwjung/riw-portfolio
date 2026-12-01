import { ContactLinks } from "@/components/ContactLinks";
import { loadProfile } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";

export function Footer({ lang }: { lang: Locale }) {
  const { name, contacts } = loadProfile();
  const dict = getDictionary(lang);
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-8">
        <h2 className="font-display text-2xl">{dict["footer.contact"]}</h2>
        <dl className="flex flex-wrap gap-x-8 gap-y-4 text-sm">
          <ContactLinks
            emailParts={contacts.email.split("@")}
            phoneParts={Array.from(contacts.phone)}
            emailLabel={dict["footer.email"]}
            phoneLabel={dict["footer.phone"]}
            note={dict["footer.noscript"]}
          />
          {(["linkedin", "github"] as const).map((channel) => (
            <div key={channel}>
              <dt className="sr-only">{dict[`footer.${channel}`]}</dt>
              <dd>
                <a
                  className="text-indigo underline"
                  href={contacts[channel]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {dict[`footer.${channel}`]}
                </a>
              </dd>
            </div>
          ))}
          <div>
            <dt>{dict["footer.line"]}</dt>
            <dd>{contacts.line}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted">
          © {new Date().getUTCFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
