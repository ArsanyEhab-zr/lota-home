import type { PolicySection } from "@/components/pages/PolicyPage";

export const POLICY_KEYS = [
  "privacy-policy",
  "delivery-shipping-policy",
] as const;

export type PolicyKey = (typeof POLICY_KEYS)[number];
export type PolicyContentLocale = "ar" | "en";
export type PolicyContentDirection = "rtl" | "ltr";

export interface EditablePolicyContent {
  key: PolicyKey;
  eyebrow: string;
  title: string;
  intro: string;
  lastUpdatedAt: string;
  sections: PolicySection[];
  contentLocale: PolicyContentLocale;
  direction: PolicyContentDirection;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function parseDirection(value: unknown, locale: PolicyContentLocale): PolicyContentDirection {
  if (value === "rtl" || value === "ltr") {
    return value;
  }

  return locale === "ar" ? "rtl" : "ltr";
}

function parseSections(value: unknown): PolicySection[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const sections = value.flatMap((item) => {
    if (!isRecord(item)) {
      return [];
    }

    const title = nonEmptyString(item.title);

    if (!title) {
      return [];
    }

    const paragraphs = Array.isArray(item.paragraphs)
      ? item.paragraphs.flatMap((paragraph) => {
          const text = nonEmptyString(paragraph);
          return text ? [text] : [];
        })
      : [];
    const items = Array.isArray(item.items)
      ? item.items.flatMap((entry) => {
          const text = nonEmptyString(entry);
          return text ? [text] : [];
        })
      : [];

    return [{ title, ...(paragraphs.length ? { paragraphs } : {}), ...(items.length ? { items } : {}) }];
  });

  return sections.length ? sections : undefined;
}

function parsePolicyContent(value: unknown, expectedKey: PolicyKey): EditablePolicyContent | undefined {
  if (!isRecord(value) || value.key !== expectedKey) {
    return undefined;
  }

  const eyebrow = nonEmptyString(value.eyebrow);
  const title = nonEmptyString(value.title);
  const intro = nonEmptyString(value.intro);
  const lastUpdatedAt = nonEmptyString(value.lastUpdatedAt);
  const sections = parseSections(value.sections);
  const contentLocale = value.contentLocale === "en" ? "en" : value.contentLocale === "ar" ? "ar" : undefined;

  if (!eyebrow || !title || !intro || !lastUpdatedAt || !sections || !contentLocale) {
    return undefined;
  }

  return {
    key: expectedKey,
    eyebrow,
    title,
    intro,
    lastUpdatedAt,
    sections,
    contentLocale,
    direction: parseDirection(value.direction, contentLocale),
  };
}

/**
 * Reads dashboard-authored policy copy. The caller deliberately keeps a
 * translated static fallback so the policy pages remain available if the API
 * has not been configured yet or is temporarily unavailable.
 */
export async function getEditablePolicyContent(
  policy: PolicyKey,
  locale: string
): Promise<EditablePolicyContent | undefined> {
  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(
    /\/+$/,
    ""
  );
  if (!apiBaseUrl) {
    return undefined;
  }
  const requestLocale: PolicyContentLocale = locale === "en" ? "en" : "ar";

  try {
    const response = await fetch(
      `${apiBaseUrl}/policies/${encodeURIComponent(policy)}?locale=${requestLocale}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return undefined;
    }

    const payload: unknown = await response.json();
    const data = isRecord(payload) && isRecord(payload.data) ? payload.data : undefined;

    return parsePolicyContent(data, policy);
  } catch {
    return undefined;
  }
}

/** Formats an API date without allowing UTC conversion to shift the calendar day. */
export function formatPolicyLastUpdated(
  value: string,
  locale: PolicyContentLocale
): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return undefined;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    !Number.isFinite(year) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return undefined;
  }

  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
