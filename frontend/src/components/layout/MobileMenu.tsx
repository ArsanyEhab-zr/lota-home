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
  getSafeHttpUrl,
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
    <div className="flex flex-1 flex-col gap-4 px-6 py-6" aria-busy="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-10 animate-pulse bg-[var(--bg-elevated)]" />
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
  const navLinks = [
    { href: "/", label: contentText(navigation?.home) },
    { href: "/collections", label: contentText(navigation?.collections) },
    { href: "/about", label: contentText(navigation?.about) },
    { href: "/contact", label: contentText(navigation?.contact) },
    { href: "/orders", label: contentText(navigation?.orders) },
  ].filter((link): link is { href: string; label: string } => Boolean(link.label));
  const brandName = contentText(settings?.brandName);
  const logo = getSafeHttpUrl(settings?.logo);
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
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
            dir={navigationDirection}
            className={`relative z-10 flex h-full w-4/5 max-w-xs flex-col bg-[var(--bg-primary)] shadow-2xl ${
              isRtl ? "ml-auto border-l" : "mr-auto border-r"
            } border-[var(--accent-sand)]`}
          >
            <div className="flex items-center justify-between border-b border-[var(--accent-sand)] px-6 py-5">
              {(brandName || logo) && (
                <Link href="/" onClick={onClose} className="flex items-center gap-3">
                  {logo && (
                    <div className="relative h-8 w-8">
                      <Image src={logo} alt={brandName ?? ""} fill className="object-contain" priority />
                    </div>
                  )}
                  {brandName && (
                    <span className="font-serif text-xl font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                      {brandName}
                    </span>
                  )}
                </Link>
              )}
              <button
                onClick={onClose}
                className="rounded-full p-2 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--accent-gold)]"
                aria-label={common("close")}
              >
                <RiCloseLine className="h-6 w-6" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[var(--accent-sand)] bg-[var(--bg-secondary)] px-6 py-3">
              <span className="text-xs text-[var(--text-secondary)]">{t("language")}:</span>
              <div className="flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
            </div>

            {isLoading ? (
              <MobileMenuSkeleton />
            ) : (
              <div className="flex-1 space-y-1 overflow-y-auto px-6 py-6">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onClose}
                      className={`block px-3 py-3 font-serif text-base uppercase tracking-wider transition-colors ${
                        isActive
                          ? "border-s-2 border-[var(--accent-gold-deep)] bg-[var(--bg-secondary)] font-semibold text-[var(--accent-gold)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/50 hover:text-[var(--accent-gold)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}

            {!isLoading && hasContactInfo && (
              <div className="space-y-3 border-t border-[var(--accent-sand)] bg-[var(--bg-secondary)]/60 p-6 text-xs text-[var(--text-secondary)]">
                {whatsappHref && whatsappDisplay && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                  >
                    <RiWhatsappLine className="h-4 w-4 text-emerald-400" />
                    <span dir="ltr">{whatsappDisplay}</span>
                  </a>
                )}
                {phoneHref && phone && (
                  <a href={phoneHref} className="flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent-gold)]">
                    <RiPhoneLine className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span dir="ltr">{phone}</span>
                  </a>
                )}
                {emailHref && email && (
                  <a href={emailHref} className="flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent-gold)]">
                    <RiMailLine className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span className="truncate" dir="ltr">{email}</span>
                  </a>
                )}
                {socialLinks.map((socialLink) => (
                  <a
                    key={socialLink.id ?? `${socialLink.platform}-${socialLink.url}`}
                    href={socialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                  >
                    <SocialIcon platform={socialLink.platform} className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span>{socialLink.platform}</span>
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
