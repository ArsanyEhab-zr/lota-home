"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useHomeContent, useSiteSettings } from "@/hooks/useApi";
import {
  contentDirection,
  contentObject,
  contentText,
  getWhatsAppHref,
  type ContactContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import { RiWhatsappLine } from "react-icons/ri";

import { motion } from "framer-motion";

export function WhatsAppButton() {
  const t = useTranslations("contact");
  const { data: homeData, isLoading: isHomeLoading } = useHomeContent();
  const { data: siteSettingsData, isLoading: isSettingsLoading } = useSiteSettings();
  const contact = contentObject<ContactContent>(homeData?.data.contact);
  const settings = contentObject<SiteSettingsContent>(
    siteSettingsData?.data ?? homeData?.data.settings
  );

  if (isHomeLoading || isSettingsLoading) {
    return (
      <span
        className="fixed bottom-6 end-6 z-40 h-12 w-12 animate-pulse border border-[var(--accent-gold-deep)] bg-[var(--bg-dark)]"
        aria-hidden="true"
      />
    );
  }

  const whatsappHref = getWhatsAppHref(settings?.whatsapp);
  const label = contentText(contact?.whatsappButtonLabel);
  const direction = contentDirection(contact);

  if (!whatsappHref) return null;

  return (
    <motion.a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.95 }}
      className="group fixed bottom-6 end-6 z-40 flex items-center gap-2.5 border border-[var(--accent-gold-deep)] bg-[var(--bg-dark)] px-4 py-3 text-[var(--text-light)] shadow-2xl transition-colors duration-300 hover:bg-[var(--bg-dark)]"
      title={t("whatsappDirect")}
      aria-label={t("whatsappDirect")}
    >
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-transform group-hover:scale-110 animate-whatsapp-ripple">
        <RiWhatsappLine className="h-4 w-4" />
      </span>
      {label && (
        <span dir={direction} className="hidden text-xs font-serif uppercase tracking-wider text-[var(--text-light)] sm:inline">
          {label}
        </span>
      )}
    </motion.a>
  );
}
