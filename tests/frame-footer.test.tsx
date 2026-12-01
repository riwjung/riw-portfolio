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
