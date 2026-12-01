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
