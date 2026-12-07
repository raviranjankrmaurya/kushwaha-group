import Link from "next/link";
import type { Locale, SiteSettings } from "@kushwaha/types";
import { getDictionary } from "@kushwaha/i18n";

export function SiteFooter({ locale, site }: { locale: Locale; site: SiteSettings }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-stone-200 bg-emerald-950 text-stone-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-base font-bold tracking-[0.18em] text-white">KUSHWAHA GROUP</p>
          <p className="mt-2 max-w-sm text-sm text-stone-300">{site.tagline}</p>
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-emerald-300">
            {site.descriptor}
          </p>
          <p className="mt-4 text-sm text-stone-400">{site.location}</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            {dict.footer.company}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/about`} className="hover:text-white">
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/divisions`} className="hover:text-white">
                {dict.nav.divisions}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/services`} className="hover:text-white">
                {dict.nav.services}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/machinery`} className="hover:text-white">
                {dict.nav.machinery}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            {dict.footer.contact}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/book`} className="hover:text-white">
                {dict.nav.book}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/contact`} className="hover:text-white">
                {dict.nav.contact}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} KUSHWAHA GROUP. {dict.footer.rights}
          </p>
          <p className="max-w-xl">{dict.footer.legal}</p>
        </div>
      </div>
    </footer>
  );
}
