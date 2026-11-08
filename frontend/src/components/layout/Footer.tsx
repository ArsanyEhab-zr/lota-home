"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useHomeContent, useSiteSettings } from "@/hooks/useApi";
import { SocialIcon } from "@/components/ui/SocialIcon";
import {
  contentDirection,
  contentItems,
  contentObject,
  contentText,
  directionForLocale,
  getMailtoHref,
  getSafeHttpUrl,
  getSocialLinks,
  getTelHref,
  getWhatsAppHref,
  type FooterContent,
  type FooterTrustItem,
  type NavigationContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import type { IconType } from "react-icons";
import {
  RiExchangeLine,
  RiMailLine,
  RiMapPinLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiTruckLine,
  RiWhatsappLine,
} from "react-icons/ri";

const trustIcons: Record<string, IconType> = {
  shield: RiShieldCheckLine,
  truck: RiTruckLine,
  exchange: RiExchangeLine,
};

function FooterSkeleton() {
  return (
    <footer className="border-t border-[var(--accent-sand)] bg-[var(--bg-dark)] text-[var(--text-light)]" aria-busy="true">
      <div className="border-b border-[var(--accent-sand)] bg-[var(--bg-dark)] py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse bg-[var(--bg-secondary)]" />
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse bg-[var(--bg-card)]" />
        ))}
      </div>
    </footer>
  );
}

export function Footer() {
  const t = useTranslations("footer");
  const common = useTranslations("common");
  const navTranslations = useTranslations("nav");
  const locale = useLocale();
  const { data: homeData, isLoading: isHomeLoading } = useHomeContent();
  const { data: siteSettingsData, isLoading: isSettingsLoading } = useSiteSettings();
  const footer = contentObject<FooterContent>(homeData?.data.footer);
  const navigation = contentObject<NavigationContent>(homeData?.data.navigation);
  const settings = contentObject<SiteSettingsContent>(
    siteSettingsData?.data ?? homeData?.data.settings
  );

  if (isHomeLoading || isSettingsLoading) return <FooterSkeleton />;
  if (!footer && !navigation && !settings) return null;

  const footerDirection =
    contentDirection(footer) ?? directionForLocale(settings?.requestedLocale) ?? (locale === "ar" ? "rtl" : "ltr");
  const navigationDirection = contentDirection(navigation) ?? footerDirection;
  const brandName = contentText(settings?.brandName);
  const logo = getSafeHttpUrl(settings?.logo);
  const description = contentText(footer?.description);
  const copyright = contentText(footer?.copyright);
  const email = contentText(settings?.email);
  const phone = contentText(settings?.phone);
  const whatsapp = contentText(settings?.whatsapp);
  const whatsappDisplay = contentText(settings?.whatsappDisplay) ?? whatsapp;
  const address = contentText(settings?.address);
  const emailHref = getMailtoHref(email);
  const phoneHref = getTelHref(phone);
  const whatsappHref = getWhatsAppHref(whatsapp);
  const socialLinks = getSocialLinks(settings);
  const trustItems = contentItems<FooterTrustItem>(footer?.trustItems)
    .map((item) => ({
      icon: contentText(item.icon),
      title: contentText(item.title),
      description: contentText(item.description),
    }))
    .filter((item) => item.title || item.description);
  const quickLinks = [
    { href: "/", label: contentText(navigation?.home) },
    { href: "/collections", label: contentText(navigation?.collections) },
    { href: "/products", label: contentText(navigation?.products) },
    { href: "/about", label: contentText(navigation?.about) },
  ].filter((link): link is { href: string; label: string } => Boolean(link.label));
  const customerLinks = [
    { href: "/orders", label: contentText(navigation?.orders) },
    { href: "/cart", label: navTranslations("cart") },
    { href: "/checkout", label: common("checkout") },
    { href: "/privacy-policy", label: t("privacyPolicy") },
    { href: "/delivery-shipping-policy", label: t("deliveryShippingPolicy") },
    { href: "/contact", label: contentText(navigation?.contact) },
  ].filter((link): link is { href: string; label: string } => Boolean(link.label));
  const hasContactInfo = Boolean(emailHref || phoneHref || whatsappHref || address);

  return (
    <footer className="border-t border-[var(--accent-sand)] bg-[var(--bg-dark)] text-[var(--text-light)]">
      {trustItems.length > 0 && (
        <div dir={footerDirection} className="border-b border-[var(--accent-sand)] bg-[var(--bg-dark)] py-8">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 text-center sm:grid-cols-3 sm:px-6 sm:text-start lg:px-8">
            {trustItems.map((item, index) => {
              const Icon = trustIcons[item.icon ?? ""] ?? RiShieldCheckLine;

              return (
                <div
                  key={`${item.title ?? item.description ?? "trust"}-${index}`}
                  className="flex items-center justify-center gap-3.5 sm:justify-start"
                >
                  <Icon className="h-6 w-6 shrink-0 text-[var(--accent-gold)]" />
                  <div>
                    {item.title && (
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-light)]">
                        {item.title}
                      </h4>
                    )}
                    {item.description && <p className="text-xs text-[var(--text-muted)]">{item.description}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {(brandName || logo || description || socialLinks.length > 0) && (
            <div dir={footerDirection} className="space-y-4">
              {(brandName || logo) && (
                <Link href="/" className="flex items-center gap-3">
                  {logo && (
                    <div className="relative h-9 w-9 rounded-sm bg-[var(--bg-primary)] p-1">
                      <Image src={logo} alt={brandName ?? ""} fill className="object-contain p-0.5" />
                    </div>
                  )}
                  {brandName && (
                    <span className="font-serif text-2xl font-bold uppercase tracking-[0.2em] text-[var(--text-light)]">
                      {brandName}
                    </span>
                  )}
                </Link>
              )}
              {description && <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">{description}</p>}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialLinks.map((socialLink) => (
                    <a
                      key={socialLink.id ?? `${socialLink.platform}-${socialLink.url}`}
                      href={socialLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-[var(--accent-sand)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-light)] transition-colors hover:text-[var(--accent-gold)]"
                    >
                      <SocialIcon platform={socialLink.platform} className="h-4 w-4 text-[var(--accent-gold)]" />
                      <span>{socialLink.platform}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {quickLinks.length > 0 && (
            <div dir={navigationDirection} className="space-y-4">
              <h4 className="font-serif text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
                {t("quickLinks")}
              </h4>
              <ul className="space-y-2.5 text-xs text-[var(--text-muted)]">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-[var(--text-light)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {customerLinks.length > 0 && (
            <div dir={navigationDirection} className="space-y-4">
              <h4 className="font-serif text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
                {t("customerCare")}
              </h4>
              <ul className="space-y-2.5 text-xs text-[var(--text-muted)]">
                {customerLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-[var(--text-light)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasContactInfo && (
            <div dir={footerDirection} className="space-y-4">
              <h4 className="font-serif text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
                {t("contactUs")}
              </h4>
              <ul className="space-y-3 text-xs text-[var(--text-muted)]">
                {emailHref && email && (
                  <li>
                    <a href={emailHref} className="flex items-center gap-2.5 transition-colors hover:text-[var(--text-light)]">
                      <RiMailLine className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                      <span className="truncate" dir="ltr">{email}</span>
                    </a>
                  </li>
                )}
                {phoneHref && phone && (
                  <li>
                    <a href={phoneHref} className="flex items-center gap-2.5 transition-colors hover:text-[var(--text-light)]">
                      <RiPhoneLine className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                      <span dir="ltr">{phone}</span>
                    </a>
                  </li>
                )}
                {whatsappHref && whatsappDisplay && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 transition-colors hover:text-[var(--text-light)]"
                    >
                      <RiWhatsappLine className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span dir="ltr">{whatsappDisplay}</span>
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex items-start gap-2.5">
                    <RiMapPinLine className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                    <div>
                      <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wider text-[var(--accent-gold)]">
                        {t("addressLabel")}
                      </span>
                      <span className="block leading-relaxed">{address}</span>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div
          dir={footerDirection}
          className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--accent-sand)] pt-8 text-xs text-[var(--text-muted)] sm:flex-row"
        >
          {copyright && <p>{copyright}</p>}
          <p dir="ltr">
            Made By{" "}
            <a
              href="https://marketopiateam.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent-gold)] transition-colors hover:text-[var(--accent-gold-light)] hover:underline"
            >
              Marketopia
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
