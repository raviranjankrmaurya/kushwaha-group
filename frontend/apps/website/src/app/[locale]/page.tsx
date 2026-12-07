import Link from "next/link";
import type { DivisionCode, Locale } from "@kushwaha/types";
import { getDictionary, toLocale } from "@kushwaha/i18n";
import { fallbackSite, getPublishedMachines, getSiteSettings } from "../../lib/api";
import { MachineCard } from "../../components/machine-card";

export const dynamic = "force-dynamic";

const DIVISION_CODES: DivisionCode[] = ["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const [site, machines] = await Promise.all([getSiteSettings(), getPublishedMachines()]);
  const brand = site ?? fallbackSite;

  return (
    <>
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-emerald-50 via-stone-50 to-stone-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800">
            {dict.hero.eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
            {dict.hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-700">
            {dict.hero.subtitle}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/book`}
              className="rounded-md bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
            >
              {dict.hero.primaryCta}
            </Link>
            <Link
              href={`/${locale}/divisions`}
              className="rounded-md border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 transition-colors hover:bg-stone-100"
            >
              {dict.hero.secondaryCta}
            </Link>
          </div>
          <p className="mt-5 text-xs text-stone-500">{dict.hero.note}</p>

          <dl className="mt-14 grid gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-3">
            {[brand.location, brand.descriptor, brand.tagline].map((value, index) => (
              <div key={index} className="bg-white px-5 py-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                  {index === 0 ? "Location" : index === 1 ? "Divisions" : "Brand"}
                </dt>
                <dd className="mt-1 text-sm font-medium text-stone-800">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {dict.divisions.title}
          </h2>
          <p className="mt-2 text-stone-600">{dict.divisions.subtitle}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DIVISION_CODES.map((code) => {
            const division = dict.divisions.items[code];
            return (
              <article
                key={code}
                className="group flex flex-col rounded-xl border border-stone-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  {code}
                </span>
                <h3 className="mt-2 text-base font-semibold text-stone-900">{division.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                  {division.summary}
                </p>
                <Link
                  href={`/${locale}/divisions#${code.toLowerCase()}`}
                  className="mt-4 text-sm font-semibold text-emerald-800 hover:underline"
                >
                  {dict.common.readMore} →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                {dict.machinery.title}
              </h2>
              <p className="mt-2 max-w-xl text-stone-600">{dict.machinery.subtitle}</p>
            </div>
            <Link
              href={`/${locale}/machinery`}
              className="text-sm font-semibold text-emerald-800 hover:underline"
            >
              {dict.common.readMore} →
            </Link>
          </div>

          {machines.length === 0 ? (
            <div className="mt-8 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-6 py-12 text-center text-sm text-stone-600">
              {dict.machinery.empty}
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {machines.slice(0, 6).map((machine) => (
                <MachineCard key={machine.id} machine={machine} locale={locale} dict={dict} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
