"use client";

import React, { useEffect, useRef, useTransition } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { useSiteSettings } from "@/hooks/useApi";
import {
  contentObject,
  getDefaultLocale,
  getEnabledLocales,
  type ContentLocale,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import { RiGlobalLine } from "react-icons/ri";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale() === "en" ? "en" : "ar";
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const redirectKeyRef = useRef<string | null>(null);
  const { data, isLoading } = useSiteSettings();
  const settings = contentObject<SiteSettingsContent>(data?.data);
  const enabledLocales = getEnabledLocales(settings);
  const defaultLocale = getDefaultLocale(settings);
  const isCurrentLocaleEnabled = enabledLocales.includes(locale);

  useEffect(() => {
    if (!settings || isCurrentLocaleEnabled) {
      redirectKeyRef.current = null;
      return;
    }

    const destination =
      (defaultLocale && enabledLocales.includes(defaultLocale) ? defaultLocale : enabledLocales[0]) ?? null;

    if (!destination || destination === locale) return;

    const redirectKey = `${pathname}:${locale}:${destination}`;
    if (redirectKeyRef.current === redirectKey) return;

    redirectKeyRef.current = redirectKey;
    startTransition(() => {
      router.replace(pathname, { locale: destination });
    });
  }, [defaultLocale, enabledLocales, isCurrentLocaleEnabled, locale, pathname, router, settings, startTransition]);

  if (isLoading) {
    return <span className={`inline-block h-8 w-20 animate-pulse bg-[var(--bg-elevated)] ${className}`} aria-hidden="true" />;
  }

  if (!settings || !isCurrentLocaleEnabled || enabledLocales.length < 2) return null;

  const nextLocale = enabledLocales.find((enabledLocale) => enabledLocale !== locale) as ContentLocale | undefined;
  if (!nextLocale) return null;

  const nextLanguageLabel = nextLocale === "ar" ? "العربية" : "English";

  const toggleLanguage = () => {
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  return (
    <button
      onClick={toggleLanguage}
      disabled={isPending}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--color-secondary-mint)]/30 disabled:pointer-events-none disabled:opacity-60 cursor-pointer ${className}`}
      title={nextLanguageLabel}
      aria-label={nextLanguageLabel}
    >
      <RiGlobalLine className="h-3.5 w-3.5 text-[var(--brand-secondary)]" />
      <span>{nextLanguageLabel}</span>
    </button>
  );
}
