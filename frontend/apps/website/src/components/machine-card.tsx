import Link from "next/link";
import type { Locale, MachineSummary } from "@kushwaha/types";
import type { Dictionary } from "@kushwaha/i18n";
import { formatInr } from "../lib/format";

const availabilityTone: Record<MachineSummary["availability"], string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-900",
  BOOKED: "bg-amber-100 text-amber-900",
  MAINTENANCE: "bg-sky-100 text-sky-900",
  INACTIVE: "bg-stone-200 text-stone-700",
};

export function MachineCard({
  machine,
  locale,
  dict,
}: {
  machine: MachineSummary;
  locale: Locale;
  dict: Dictionary;
}) {
  const rate = formatInr(machine.rentalRate);
  const specs = [machine.brand, machine.model, machine.horsepower ? `${machine.horsepower} HP` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-stone-100 to-emerald-50">
        {machine.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={machine.imageUrl}
            alt={machine.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-xs font-medium uppercase tracking-[0.18em] text-stone-400">
            {machine.division}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-stone-900">{machine.name}</h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${availabilityTone[machine.availability]}`}
          >
            {dict.machinery.availability[machine.availability]}
          </span>
        </div>

        {specs ? <p className="mt-1 text-xs text-stone-500">{specs}</p> : null}
        {machine.description ? (
          <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">{machine.description}</p>
        ) : (
          <div className="flex-1" />
        )}

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
          <p className="text-sm font-semibold text-stone-900">
            {rate ? (
              <>
                {rate}
                {machine.rateUnit ? (
                  <span className="ml-1 text-xs font-normal text-stone-500">
                    / {machine.rateUnit}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-xs font-medium text-stone-500">
                {dict.machinery.rateOnRequest}
              </span>
            )}
          </p>
          {machine.bookingEnabled ? (
            <Link
              href={`/${locale}/book?machine=${encodeURIComponent(machine.name)}&division=${machine.division}`}
              className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {dict.machinery.bookThis}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
