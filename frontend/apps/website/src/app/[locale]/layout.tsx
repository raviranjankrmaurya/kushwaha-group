import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { LOCALES, getDictionary, toLocale, isLocale } from "@kushwaha/i18n";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import { fallbackSite, getSiteSettings } from "../../lib/api";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = toLocale(raw);
  const dict = getDictionary(locale);
  const site = (await getSiteSettings()) ?? fallbackSite;

  return {
    title: {
      default: `${site.brandName} — ${site.tagline}`,
      template: `%s | ${site.brandName}`,
    },
    description: dict.hero.subtitle,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    alternates: {
      languages: Object.fromEntries(LOCALES.map((code) => [code, `/${code}`])),
    },
    openGraph: {
      title: `${site.brandName} — ${site.tagline}`,
      description: dict.hero.subtitle,
      locale: dict.meta.htmlLang,
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = toLocale(raw);
  const dict = getDictionary(locale);
  const site = (await getSiteSettings()) ?? fallbackSite;

  return (
    <html lang={dict.meta.htmlLang}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader locale={locale} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} site={site} />
      </body>
    </html>
  );
}
