import type { Metadata } from "next";
import type { DivisionCode } from "@kushwaha/types";
import { getDictionary, toLocale } from "@kushwaha/i18n";

export const metadata: Metadata = { title: "Divisions" };

const CODES: DivisionCode[] = ["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"];

export default async function DivisionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.divisions.title}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">{dict.divisions.subtitle}</p>

      <div className="mt-10 space-y-4">
        {CODES.map((code, index) => {
          const division = dict.divisions.items[code];
          return (
            <section
              key={code}
              id={code.toLowerCase()}
              className="scroll-mt-24 rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-800">
                  {String(index + 1).padStart(2, "0")} · {code}
                </span>
                <h2 className="text-xl font-semibold text-stone-900">{division.name}</h2>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-stone-600">{division.summary}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
