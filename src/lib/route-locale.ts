import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";

export type LocalePageProps = { params: Promise<{ lang: string }> };

export function readLocale(value: string): Locale {
  if (!isLocale(value)) notFound();
  return value;
}
