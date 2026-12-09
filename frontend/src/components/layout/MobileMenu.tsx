"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useHomeContent, useSiteSettings } from "@/hooks/useApi";
import { SocialIcon } from "@/components/ui/SocialIcon";
import {
  contentDirection,
  contentObject,
  contentText,
  directionForLocale,
  getMailtoHref,
  getSocialLinks,
  getTelHref,
  getWhatsAppHref,
  type NavigationContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { RiCloseLine, RiMailLine, RiPhoneLine, RiWhatsappLine } from "react-icons/ri";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

function MobileMenuSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-3 px-6 py-6" aria-busy="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-10 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
      ))}
    </div>
  );
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const { data: homeData, isLoading: isHomeLoading } = useHomeContent();
  const { data: siteSettingsData, isLoading: isSettingsLoading } = useSiteSettings();
  const navigation = contentObject<NavigationContent>(homeData?.data.navigation);
  const settings = contentObject<SiteSettingsContent>(
    siteSettingsData?.data ?? homeData?.data.settings
  );

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const navigationDirection =
    contentDirection(navigation) ?? directionForLocale(settings?.requestedLocale) ?? (locale === "ar" ? "rtl" : "ltr");
  const isRtl = navigationDirection === "rtl";
  const isAr = (settings?.requestedLocale ?? locale) === "ar";

  const rawBrandName = contentText(settings?.brandName);
  const brandName = rawBrandName || (isAr ? "لؤطة هوم" : "Lota Home");

  const navLinks = [
    { href: "/", label: contentText(navigation?.home) || (isAr ? "الرئيسية" : "Home") },
    { href: "/products", label: isAr ? "جميع المنتجات" : "All Products" },
    { href: "/about", label: isAr ? "عن لؤطة هوم" : "About Us" },
    { href: "/contact", label: contentText(navigation?.contact) || (isAr ? "تواصل معنا" : "Contact") },
    { href: "/orders", label: contentText(navigation?.orders) || (isAr ? "طلباتي" : "Orders") },
  ];

  const email = contentText(settings?.email);
  const phone = contentText(settings?.phone);
  const whatsapp = contentText(settings?.whatsapp);
  const whatsappDisplay = contentText(settings?.whatsappDisplay) ?? whatsapp;
  const emailHref = getMailtoHref(email);
  const phoneHref = getTelHref(phone);
  const whatsappHref = getWhatsAppHref(whatsapp);
  const socialLinks = getSocialLinks(settings);
  const hasContactInfo = Boolean(emailHref || phoneHref || whatsappHref || socialLinks.length);
  const isLoading = isHomeLoading || isSettingsLoading;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            dir={navigationDirection}
            className={`relative z-10 flex h-full w-4/5 max-w-xs flex-col bg-[var(--bg-primary)] shadow-2xl ${
              isRtl ? "ml-auto border-l" : "mr-auto border-r"
            } border-[var(--border-subtle)]`}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-5 bg-[var(--bg-secondary)]/50">
              <Link href="/" onClick={onClose} className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 rounded-xl bg-white/95 p-1 ring-1 ring-[var(--border-subtle)] shadow-xs">
                  <Image
                    src="/logo.png"
                    unoptimized
                    alt={brandName}
                    fill
                    sizes="44px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-lg text-[var(--brand-primary)] leading-tight font-sans">
                    {brandName}
                  </span>
                  <span className="text-[10px] text-[var(--color-secondary)]">
                    {isAr ? "للأدوات المنزلية والأجهزة" : "Homeware & Appliances"}
                  </span>
                </div>
              </Link>
              <button
                onClick={onClose}
                className="rounded-full p-2 text-[var(--brand-primary)] transition-colors hover:bg-[var(--color-secondary-mint)]/50"
                aria-label={common("close")}
              >
                <RiCloseLine className="h-6 w-6" />
              </button>
            </div>

            {/* Quick settings bar */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3">
              <span className="text-xs font-medium text-[var(--text-secondary)]">{t("language")}:</span>
              <div className="flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
            </div>

            {/* Navigation Links */}
            {isLoading ? (
              <MobileMenuSkeleton />
            ) : (
              <div className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onClose}
                      className={`block rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                        isActive
                          ? "bg-[var(--color-primary-subtle)] font-bold text-[var(--brand-primary)] shadow-2xs"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--brand-primary)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Contact info footer in drawer */}
            {!isLoading && hasContactInfo && (
              <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-6 text-xs text-[var(--text-secondary)]">
                {whatsappHref && whatsappDisplay && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-[var(--brand-primary)] font-medium hover:text-[var(--color-primary-light)]"
                  >
                    <RiWhatsappLine className="h-4 w-4 text-emerald-500" />
                    <span dir="ltr">{whatsappDisplay}</span>
                  </a>
                )}
                {phoneHref && phone && (
                  <a href={phoneHref} className="flex items-center gap-2.5 text-[var(--brand-primary)] font-medium hover:text-[var(--color-primary-light)]">
                    <RiPhoneLine className="h-4 w-4 text-[var(--brand-secondary)]" />
                    <span dir="ltr">{phone}</span>
                  </a>
                )}
                {emailHref && email && (
                  <a href={emailHref} className="flex items-center gap-2.5 text-[var(--brand-primary)] font-medium hover:text-[var(--color-primary-light)]">
                    <RiMailLine className="h-4 w-4 text-[var(--brand-secondary)]" />
                    <span className="truncate" dir="ltr">{email}</span>
                  </a>
                )}
                {socialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {socialLinks.map((socialLink) => (
                      <a
                        key={socialLink.id ?? `${socialLink.platform}-${socialLink.url}`}
                        href={socialLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--brand-primary)] hover:border-[var(--brand-primary)]"
                      >
                        <SocialIcon platform={socialLink.platform} className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                        <span>{socialLink.platform}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
