import type { Metadata } from "next";
import type { DivisionCode } from "@kushwaha/types";
import { getDictionary, toLocale } from "@kushwaha/i18n";
import { BookingForm } from "../../../components/booking-form";

export const metadata: Metadata = { title: "Book a service" };

const DIVISION_CODES: DivisionCode[] = ["AGRO", "MACHINERY", "ENGINEERING", "TRADE", "INFRA"];

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ machine?: string; division?: string }>;
}) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const query = await searchParams;
  const division = DIVISION_CODES.find((code) => code === query.division);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.booking.title}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">{dict.booking.subtitle}</p>

      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <BookingForm locale={locale} initialMachine={query.machine} initialDivision={division} />
      </div>
    </div>
  );
}
