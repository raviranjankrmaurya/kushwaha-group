import type { Metadata } from "next";
import { getDictionary, toLocale } from "@kushwaha/i18n";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.about.title}
      </h1>
      <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-stone-700">
        {dict.about.body.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
