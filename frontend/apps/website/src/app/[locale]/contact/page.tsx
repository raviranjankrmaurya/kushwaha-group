import type { Metadata } from "next";
import { getDictionary, toLocale } from "@kushwaha/i18n";
import { fallbackSite, getSiteSettings } from "../../../lib/api";

export const metadata: Metadata = { title: "Contact" };
export const dynamic = "force-dynamic";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const site = (await getSiteSettings()) ?? fallbackSite;

  const rows = [
    { label: dict.contact.phone, value: site.phone, href: site.phone ? `tel:${site.phone}` : null },
    {
      label: dict.contact.whatsapp,
      value: site.whatsapp,
      href: site.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, "")}` : null,
    },
    { label: dict.contact.email, value: site.email, href: site.email ? `mailto:${site.email}` : null },
    { label: dict.contact.address, value: site.address, href: null },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.contact.title}
      </h1>
      <p className="mt-3 text-stone-600">{dict.contact.subtitle}</p>

      <dl className="mt-8 divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 px-5 py-4 sm:grid-cols-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {row.label}
            </dt>
            <dd className="text-sm text-stone-800 sm:col-span-2">
              {row.value ? (
                row.href ? (
                  <a href={row.href} className="font-medium text-emerald-800 hover:underline">
                    {row.value}
                  </a>
                ) : (
                  row.value
                )
              ) : (
                <span className="text-stone-400">{dict.contact.unset}</span>
              )}
            </dd>
          </div>
        ))}
        <div className="grid gap-1 px-5 py-4 sm:grid-cols-3">
          <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {dict.contact.address}
          </dt>
          <dd className="text-sm text-stone-800 sm:col-span-2">{site.location}</dd>
        </div>
      </dl>
    </div>
  );
}
