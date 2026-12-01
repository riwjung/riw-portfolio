---
model: sonnet
effort: medium
reason: Keep raw contact values on the server and test the initial HTML and hydrated links.
---

# Footer and contact assembly

Read `00_OVERVIEW.md` first.

## Harness

Use the installed React server renderer, RTL, jsdom and p2's validated profile. Use the executable build scan in p5 for R16, including RSC and JavaScript output.

## Tests


`tests/frame-footer.test.tsx`

```tsx
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Footer } from "@/components/Footer";
import { loadProfile } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";

it("exports the translated notes, public channels and build year", () => {
  const profile = loadProfile();
  const dom = new DOMParser().parseFromString(
    renderToStaticMarkup(<Footer lang="th" />),
    "text/html",
  );
  const notes = [...dom.querySelectorAll("noscript")].map((note) => note.textContent);
  expect(notes).toEqual(Array(2).fill(getDictionary("th")["footer.noscript"]));
  const html = dom.documentElement.outerHTML;
  expect(html).not.toContain(profile.contacts.email);
  expect(html).not.toContain(profile.contacts.phone);
  expect(html).not.toContain("mailto:");
  expect(html).not.toContain("tel:");
  expect(dom.body.textContent).toContain(profile.contacts.line);
  expect(dom.body.textContent).toContain(`© ${new Date().getUTCFullYear()} ${profile.name}`);
  for (const channel of ["linkedin", "github"] as const) {
    const link = dom.querySelector(`a[href="${profile.contacts[channel]}"]`);
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
  }
});

it("assembles both links in the browser", () => {
  const { contacts } = loadProfile();
  render(<Footer lang="en" />);
  expect(screen.getByRole("link", { name: contacts.email })).toHaveAttribute(
    "href",
    `mailto:${contacts.email}`,
  );
  expect(screen.getByRole("link", { name: contacts.phone })).toHaveAttribute(
    "href",
    "tel:+66882676788",
  );
});
```

## Red

Run `npm test -- tests/frame-footer.test.tsx`. The Footer import fails.

## Implementation


`src/components/ContactLinks.tsx`

```tsx
"use client";

import { useSyncExternalStore } from "react";

type ContactProps = {
  emailParts: string[];
  phoneParts: string[];
  emailLabel: string;
  phoneLabel: string;
  note: string;
};

const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

export function ContactLinks({
  emailParts,
  phoneParts,
  emailLabel,
  phoneLabel,
  note,
}: ContactProps) {
  const mounted = useSyncExternalStore(subscribe, inBrowser, onServer);
  const email = mounted ? emailParts.join("@") : "";
  const phone = mounted ? phoneParts.join("") : "";
  const number = phone.replace(/\D/g, "").replace(/^0/, "+66");
  return (
    <>
      <div>
        <dt>{emailLabel}</dt>
        <dd>
          {mounted ? (
            <a className="text-indigo underline" href={`mailto:${email}`}>
              {email}
            </a>
          ) : (
            <noscript>
              <span>{note}</span>
            </noscript>
          )}
        </dd>
      </div>
      <div>
        <dt>{phoneLabel}</dt>
        <dd>
          {mounted ? (
            <a className="text-indigo underline" href={`tel:${number}`}>
              {phone}
            </a>
          ) : (
            <noscript>
              <span>{note}</span>
            </noscript>
          )}
        </dd>
      </div>
    </>
  );
}
```


`src/components/Footer.tsx`

```tsx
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
```

## Green

Repeat the red command. Both tests pass. The client boundary takes split arrays and translated labels. The server renderer never passes the profile object as a client prop.


Run `npx biome check --write` with the paths of this task's new and modified TypeScript files, then `npm run check`. Expect both to exit 0. Keep formatting and import ordering from the installed Biome version.
