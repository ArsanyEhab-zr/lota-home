import type { Metadata } from "next";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Reads the editable page SEO record from Laravel without inventing a
 * client-side fallback. Storefront content itself is still loaded by React Query.
 */
export async function getPageMetadata(
  page: string,
  locale: string
): Promise<Metadata> {
  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(
    /\/+$/,
    ""
  );
  if (!apiBaseUrl) {
    return {};
  }
  const requestLocale = locale === "en" ? "en" : "ar";

  try {
    const response = await fetch(
      `${apiBaseUrl}/seo/${encodeURIComponent(page)}?locale=${requestLocale}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return {};
    }

    const payload: unknown = await response.json();
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : undefined;

    if (!data) {
      return {};
    }

    const title = nonEmptyString(data.title);
    const description = nonEmptyString(data.description);
    const canonicalUrl = nonEmptyString(data.canonicalUrl);
    const indexable = data.indexable !== false;

    return {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(canonicalUrl ? { alternates: { canonical: canonicalUrl } } : {}),
      robots: indexable ? undefined : { index: false, follow: false },
    };
  } catch {
    return {};
  }
}
