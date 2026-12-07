import type { Metadata } from "next";
import { getDictionary, toLocale } from "@kushwaha/i18n";
import { getPublishedMachines } from "../../../lib/api";
import { MachineCard } from "../../../components/machine-card";

export const metadata: Metadata = { title: "Machinery" };
export const dynamic = "force-dynamic";

export default async function MachineryPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  const dict = getDictionary(locale);
  const machines = await getPublishedMachines();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {dict.machinery.title}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">{dict.machinery.subtitle}</p>

      {machines.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center text-sm text-stone-600">
          {dict.machinery.empty}
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {machines.map((machine) => (
            <MachineCard key={machine.id} machine={machine} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
