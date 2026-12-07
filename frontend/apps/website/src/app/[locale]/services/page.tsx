import type { Metadata } from "next";
import { getDictionary, toLocale } from "@kushwaha/i18n";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.services.title}
      </h1>
      <p className="mt-3 text-stone-600">{dict.services.subtitle}</p>

      <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
        {dict.services.note}
      </div>

      <ul className="mt-8 space-y-3">
        {(["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"] as const).map((code) => (
          <li key={code} className="rounded-lg border border-stone-200 bg-white p-5">
            <p className="text-sm font-semibold text-stone-900">{dict.divisions.items[code].name}</p>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">
              {dict.divisions.items[code].summary}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
