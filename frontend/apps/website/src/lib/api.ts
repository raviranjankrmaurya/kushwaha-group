import type { MachineSummary, PageResponse, SiteSettings } from "@kushwaha/types";

/**
 * Server-side reads. The public site must render even when the API is down or has no
 * content yet, so every call resolves to null instead of throwing, and pages show an
 * honest "not published yet" state rather than invented content.
 */
const internalApi = (process.env.INTERNAL_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function publicGet<T>(path: string, revalidateSeconds = 60): Promise<T | null> {
  try {
    const response = await fetch(`${internalApi}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: revalidateSeconds },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  return publicGet<SiteSettings>("/api/v1/public/site", 300);
}

export async function getPublishedMachines(): Promise<MachineSummary[]> {
  const page = await publicGet<PageResponse<MachineSummary>>(
    "/api/v1/public/machines?size=24&sort=displayOrder,asc",
    120,
  );
  return page?.items ?? [];
}

export const fallbackSite: SiteSettings = {
  brandName: "KUSHWAHA GROUP",
  tagline: "Building Rural Progress",
  descriptor: "AGRICULTURE • MACHINERY • ENGINEERING",
  location: "Dinara, Rohtas, Bihar, India",
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
};
