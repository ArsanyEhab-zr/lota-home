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
  RiHeart3Line,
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
    <footer className="border-t border-[#134954] bg-[#09282f] text-white" aria-busy="true">
      <div className="border-b border-[#134954]/60 bg-[#071f25] py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-[#0f3d46]/60" />
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-xl bg-[#0f3d46]/40" />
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
  const isAr = (settings?.requestedLocale ?? locale) === "ar";

  // Brand Name
  const rawBrandName = contentText(settings?.brandName);
  const brandName = rawBrandName || (isAr ? "لؤطة هوم" : "Lota Home");


  // Homeware Brand Description
  const rawDescription = contentText(footer?.description);
  const defaultDescription = isAr
    ? "لؤطة هوم - أدوات منزلية وتوريدات | لمنزلك | لهديتك | لذوقك"
    : "Lota Home - Homeware & Appliances | For your home, gifts, and lifestyle";
  const description = rawDescription || defaultDescription;

  // Copyright
  const rawCopyright = contentText(footer?.copyright);
  const copyright =
    rawCopyright ||
    (isAr
      ? "جميع الحقوق محفوظة لـ لؤطة هوم © 2026"
      : "All Rights Reserved to Lota Home © 2026");

  const email = contentText(settings?.email);
  const phone = contentText(settings?.phone);
  const whatsapp = contentText(settings?.whatsapp);
  const whatsappDisplay = contentText(settings?.whatsappDisplay) ?? whatsapp;
  const address = contentText(settings?.address);
  const emailHref = getMailtoHref(email);
  const phoneHref = getTelHref(phone);
  const whatsappHref = getWhatsAppHref(whatsapp);
  const socialLinks = getSocialLinks(settings);

  // Trust items: with cozy homeware defaults if empty
  const rawTrustItems = contentItems<FooterTrustItem>(footer?.trustItems)
    .map((item) => ({
      icon: contentText(item.icon),
      title: contentText(item.title),
      description: contentText(item.description),
    }))
    .filter((item) => item.title || item.description);

  const defaultTrustItems = isAr
    ? [
        {
          icon: "truck",
          title: "شحن وتوصيل سريع",
          description: "توصيل آمن وسريع لكافة محافظات مصر حتى باب بيتك",
        },
        {
          icon: "shield",
          title: "ضمان جودة الأجهزة",
          description: "أدوات وأجهزة منزلية مختارة بعناية فائقة ومضمونة 100%",
        },
        {
          icon: "exchange",
          title: "استبدال واسترجاع سهل",
          description: "سياسة استبدال واسترجاع مرنة وسريعة لراحة بالك",
        },
      ]
    : [
        {
          icon: "truck",
          title: "Fast Nationwide Delivery",
          description: "Careful and speedy delivery right to your doorstep",
        },
        {
          icon: "shield",
          title: "Quality Guaranteed",
          description: "Carefully curated homeware & appliances with full warranty",
        },
        {
          icon: "exchange",
          title: "Hassle-Free Returns",
          description: "Easy and transparent returns & exchange policy",
        },
      ];

  const trustItems = rawTrustItems.length > 0 ? rawTrustItems : defaultTrustItems;

  const quickLinks = [
    { href: "/", label: contentText(navigation?.home) || (isAr ? "الرئيسية" : "Home") },
    { href: "/products", label: isAr ? "جميع المنتجات" : "All Products" },
    { href: "/about", label: isAr ? "عن لؤطة هوم" : "About Lota Home" },
  ];

  const customerLinks = [
    { href: "/orders", label: contentText(navigation?.orders) || (isAr ? "طلباتي" : "My Orders") },
    { href: "/cart", label: navTranslations("cart") || (isAr ? "سلة المشتريات" : "Cart") },
    { href: "/checkout", label: common("checkout") || (isAr ? "إتمام الشراء" : "Checkout") },
    { href: "/privacy-policy", label: t("privacyPolicy") || (isAr ? "سياسة الخصوصية" : "Privacy Policy") },
    { href: "/delivery-shipping-policy", label: t("deliveryShippingPolicy") || (isAr ? "سياسة الشحن والتوصيل" : "Delivery Policy") },
    { href: "/contact", label: contentText(navigation?.contact) || (isAr ? "تواصل معنا" : "Contact") },
  ];

  const hasContactInfo = Boolean(emailHref || phoneHref || whatsappHref || address);

  return (
    <footer className="border-t border-[#134954] bg-gradient-to-b from-[#09282f] to-[#061e23] text-[#e6f1ed]">
      {/* Top Trust Features Banner */}
      {trustItems.length > 0 && (
        <div dir={footerDirection} className="border-b border-[#134954]/60 bg-[#071f25]/80 py-8">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 text-center sm:grid-cols-3 sm:px-6 sm:text-start lg:px-8">
            {trustItems.map((item, index) => {
              const Icon = trustIcons[item.icon ?? ""] ?? RiShieldCheckLine;

              return (
                <div
                  key={`${item.title ?? item.description ?? "trust"}-${index}`}
                  className="flex items-center justify-center gap-4 rounded-xl border border-[#134954]/40 bg-[#0f3d46]/30 p-4 transition-all hover:bg-[#0f3d46]/50 sm:justify-start"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-peach)]/15 text-[var(--color-peach)]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    {item.title && (
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        {item.title}
                      </h4>
                    )}
                    {item.description && (
                      <p className="mt-0.5 text-xs text-[#a3c4bd] leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Footer Links & Info Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand Info & Mission */}
          <div dir={footerDirection} className="space-y-4">
            <Link href="/" className="group inline-flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 rounded-xl bg-white p-1 ring-1 ring-white/20 shadow-xs">
                <Image
                  src="/logo.png"
                  unoptimized
                  alt={brandName}
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-2xl text-white tracking-tight font-sans">
                  {brandName}
                </span>
                <span className="text-[11px] font-medium text-[var(--color-peach)]">
                  {isAr ? "للأدوات المنزلية والأجهزة" : "Homeware & Appliances"}
                </span>
              </div>
            </Link>

            <p className="max-w-sm text-xs leading-relaxed text-[#b0cec7]">
              {description}
            </p>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {socialLinks.map((socialLink) => (
                  <a
                    key={socialLink.id ?? `${socialLink.platform}-${socialLink.url}`}
                    href={socialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#175562] bg-[#0c313a] px-3 py-2 text-xs font-medium text-[#e6f1ed] transition-all hover:border-[var(--color-peach)] hover:bg-[#11404c] hover:text-white"
                  >
                    <SocialIcon platform={socialLink.platform} className="h-4 w-4 text-[var(--color-peach)]" />
                    <span>{socialLink.platform}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div dir={navigationDirection} className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-peach)]" />
              {t("quickLinks")}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a3c4bd]">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[var(--color-peach)] hover:underline inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care Links */}
          <div dir={navigationDirection} className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-peach)]" />
              {t("customerCare")}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#a3c4bd]">
              {customerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[var(--color-peach)] hover:underline inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us Info */}
          {hasContactInfo && (
            <div dir={footerDirection} className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-peach)]" />
                {t("contactUs")}
              </h4>
              <ul className="space-y-3 text-xs text-[#a3c4bd]">
                {whatsappHref && whatsappDisplay && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-emerald-400 transition-colors hover:text-emerald-300"
                    >
                      <RiWhatsappLine className="h-4 w-4 shrink-0" />
                      <span dir="ltr" className="font-semibold">{whatsappDisplay}</span>
                    </a>
                  </li>
                )}
                {phoneHref && phone && (
                  <li>
                    <a
                      href={phoneHref}
                      className="flex items-center gap-2.5 transition-colors hover:text-white"
                    >
                      <RiPhoneLine className="h-4 w-4 shrink-0 text-[var(--color-peach)]" />
                      <span dir="ltr">{phone}</span>
                    </a>
                  </li>
                )}
                {emailHref && email && (
                  <li>
                    <a
                      href={emailHref}
                      className="flex items-center gap-2.5 transition-colors hover:text-white"
                    >
                      <RiMailLine className="h-4 w-4 shrink-0 text-[var(--color-peach)]" />
                      <span className="truncate" dir="ltr">{email}</span>
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex items-start gap-2.5">
                    <RiMapPinLine className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-peach)]" />
                    <div>
                      <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wider text-[var(--color-secondary-light)]">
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

        {/* Bottom Copyright Bar */}
        <div
          dir={footerDirection}
          className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#134954]/60 pt-8 text-xs text-[#82a8a1] sm:flex-row"
        >
          <p>{copyright}</p>
          <p dir="ltr" className="flex items-center gap-1.5">
            <span>Made with</span>
            <RiHeart3Line className="h-3.5 w-3.5 text-[var(--accent-coral)]" />
            <span>By</span>
            <a
              href="https://marketopiateam.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white transition-colors hover:text-[var(--color-peach)] hover:underline"
            >
              Marketopia
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
