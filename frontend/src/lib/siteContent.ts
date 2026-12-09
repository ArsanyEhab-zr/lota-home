export type ContentLocale = "ar" | "en";
export type ContentDirection = "rtl" | "ltr";

export interface ContentMeta {
  contentLocale?: ContentLocale;
  direction?: ContentDirection;
}

export interface HeroContent extends ContentMeta {
  /** Defaults to true for API responses created before image visibility controls existed. */
  showImage?: boolean;
  tag?: string;
  title?: string;
  subtitle?: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  floatingLabel?: string;
  badges?: Array<{ text?: string }>;
  image?: string | null;
}

export interface AboutHomeContent extends ContentMeta {
  /** Defaults to true for API responses created before image visibility controls existed. */
  showImages?: boolean;
  tag?: string;
  title?: string;
  p1?: string;
  p2?: string;
  missionTitle?: string;
  missionDescription?: string;
  visionTitle?: string;
  visionDescription?: string;
  primaryImage?: string | null;
  secondaryImage?: string | null;
}

export interface ContactContent extends ContentMeta {
  tag?: string;
  title?: string;
  subtitle?: string;
  infoTitle?: string;
  hours?: string;
  whatsappButtonLabel?: string;
}

export interface FooterTrustItem {
  icon?: string;
  title?: string;
  description?: string;
}

export interface FooterContent extends ContentMeta {
  description?: string;
  copyright?: string;
  madeBy?: string;
  creditUrl?: string;
  trustItems?: FooterTrustItem[];
}

export interface NavigationContent extends ContentMeta {
  home?: string;
  products?: string;
  about?: string;
  contact?: string;
  orders?: string;
}

export interface SocialLinkContent {
  id?: string;
  platform: string;
  url: string;
}

export interface SiteSettingsContent {
  brandName?: string;
  brandNameAr?: string;
  brandNameEn?: string;
  logo?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  whatsappDisplay?: string | null;
  address?: string | null;
  enabledLocales?: ContentLocale[];
  defaultLocale?: ContentLocale;
  requestedLocale?: ContentLocale;
  socialLinks?: SocialLinkContent[];
}

export interface SafeLink {
  href: string;
  external: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function contentObject<T>(value: unknown): T | undefined {
  return isRecord(value) ? (value as T) : undefined;
}

export function contentItems<T>(value: unknown): T[] {
  return Array.isArray(value)
    ? value.filter(isRecord).map((item) => item as T)
    : [];
}

/** Returns CMS text only when a meaningful value was supplied. */
export function contentText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Convert CMS descriptions to safe plain text so editor markup such as
 * an empty `<p></p>` never appears visibly on a storefront card.
 */
export function contentPlainText(value: unknown): string | undefined {
  const text = contentText(value);

  if (!text) return undefined;

  const plainText = text
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plainText || undefined;
}

export function contentDirection(content?: ContentMeta): ContentDirection | undefined {
  if (content?.direction === "rtl" || content?.direction === "ltr") {
    return content.direction;
  }

  return directionForLocale(content?.contentLocale);
}

export function directionForLocale(locale: unknown): ContentDirection | undefined {
  if (locale === "ar") return "rtl";
  if (locale === "en") return "ltr";
  return undefined;
}

export function getSafeHttpUrl(value: unknown): string | undefined {
  const href = contentText(value);

  if (!href) return undefined;

  // 1. If already a full URL with protocol
  try {
    const url = new URL(href);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
  } catch {
    // Continue to relative path resolution
  }

  // 2. If relative path starting with '/'
  if (href.startsWith("/")) {
    const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    try {
      if (rawApiUrl) {
        const origin = new URL(rawApiUrl).origin;
        return `${origin}${href}`;
      }
      return href;
    } catch {
      return href;
    }
  }

  // 3. If relative path without leading slash (e.g., storage/... or seed/...)
  if (href.startsWith("storage/") || href.startsWith("seed/")) {
    const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    try {
      if (rawApiUrl) {
        const origin = new URL(rawApiUrl).origin;
        return `${origin}/${href}`;
      }
      return `/${href}`;
    } catch {
      return `/${href}`;
    }
  }

  return undefined;
}

/** Accepts safe internal routes, hash links, and HTTP(S) destination URLs. */
export function getSafeLink(value: unknown): SafeLink | undefined {
  const href = contentText(value);

  if (!href) return undefined;

  if ((href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")) {
    return { href, external: false };
  }

  const externalUrl = getSafeHttpUrl(href);
  return externalUrl ? { href: externalUrl, external: true } : undefined;
}

export function getMailtoHref(value: unknown): string | undefined {
  const email = contentText(value);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return undefined;

  return `mailto:${email}`;
}

export function getTelHref(value: unknown): string | undefined {
  const phone = contentText(value);
  const normalized = phone?.replace(/[^\d+]/g, "");

  return normalized && /\d{7,}/.test(normalized) ? `tel:${normalized}` : undefined;
}

export function getWhatsAppHref(value: unknown): string | undefined {
  const phone = contentText(value)?.replace(/\D/g, "");

  return phone && phone.length >= 7 ? `https://wa.me/${phone}` : undefined;
}

export function getEnabledLocales(settings?: SiteSettingsContent): ContentLocale[] {
  return Array.isArray(settings?.enabledLocales)
    ? settings.enabledLocales.filter(
        (locale): locale is ContentLocale => locale === "ar" || locale === "en"
      )
    : [];
}

export function getDefaultLocale(settings?: SiteSettingsContent): ContentLocale | undefined {
  return settings?.defaultLocale === "ar" || settings?.defaultLocale === "en"
    ? settings.defaultLocale
    : undefined;
}

export function getSocialLinks(settings?: SiteSettingsContent): SocialLinkContent[] {
  return contentItems<SocialLinkContent>(settings?.socialLinks).flatMap((link) => {
    const platform = contentText(link.platform);
    const url = getSafeHttpUrl(link.url);

    return platform && url ? [{ id: contentText(link.id), platform, url }] : [];
  });
}

export function socialPlatformKey(platform: string): string {
  return platform.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}
