"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALES, LOCALE_COOKIE, localeLabel, type Locale } from "@kushwaha/i18n";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const [pending, startTransition] = useTransition();

  function switchTo(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    const segments = pathname.split("/");
    segments[1] = next;
    startTransition(() => router.push(segments.join("/") || `/${next}`));
    router.refresh();
  }

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-stone-300 bg-white/70 p-0.5"
      aria-label="Language"
      aria-busy={pending}
    >
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => switchTo(locale)}
          aria-current={locale === current ? "true" : undefined}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            locale === current
              ? "bg-emerald-700 text-white"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {localeLabel(locale)}
        </button>
      ))}
    </div>
  );
}
