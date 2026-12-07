"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@kushwaha/types";
import { getDictionary } from "@kushwaha/i18n";
import { LocaleSwitcher } from "./locale-switcher";

export function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [open, setOpen] = useState(false);

  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/divisions`, label: dict.nav.divisions },
    { href: `/${locale}/machinery`, label: dict.nav.machinery },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href={`/${locale}`} className="flex shrink-0 flex-col leading-tight">
          <span className="whitespace-nowrap text-sm font-bold tracking-[0.16em] text-emerald-900">
            KUSHWAHA GROUP
          </span>
          <span className="whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.14em] text-stone-500">
            Agriculture • Machinery • Engineering
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-emerald-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LocaleSwitcher current={locale} />
          </div>
          <Link
            href={`/${locale}/book`}
            className="hidden whitespace-nowrap rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 sm:inline-block"
          >
            {dict.nav.book}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 lg:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-stone-200 bg-white px-4 pb-4 lg:hidden">
          <nav className="flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={`/${locale}/book`}
              onClick={() => setOpen(false)}
              className="mt-2 rounded-md bg-emerald-700 px-3 py-2.5 text-center text-sm font-semibold text-white"
            >
              {dict.nav.book}
            </Link>
          </nav>
          <div className="pt-2 sm:hidden">
            <LocaleSwitcher current={locale} />
          </div>
        </div>
      ) : null}
    </header>
  );
}
