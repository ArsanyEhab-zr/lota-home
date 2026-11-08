"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useHomeContent, useSiteSettings, useSubmitContact } from "@/hooks/useApi";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SocialIcon } from "@/components/ui/SocialIcon";
import {
  contentDirection,
  contentObject,
  contentText,
  getMailtoHref,
  getSocialLinks,
  getTelHref,
  getWhatsAppHref,
  type ContactContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import toast from "react-hot-toast";
import {
  RiMailLine,
  RiMapPinLine,
  RiPhoneLine,
  RiSendPlaneLine,
  RiWhatsappLine,
} from "react-icons/ri";

function ContactSkeleton() {
  return (
    <section className="bg-[var(--bg-primary)] py-20 sm:py-28" aria-busy="true">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center md:mb-16">
          <div className="mx-auto h-6 w-32 animate-pulse bg-[var(--bg-elevated)]" />
          <div className="mx-auto h-10 w-3/4 animate-pulse bg-[var(--bg-elevated)]" />
          <div className="mx-auto h-5 w-2/3 animate-pulse bg-[var(--bg-elevated)]" />
        </div>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="h-[30rem] animate-pulse bg-[var(--bg-dark)] lg:col-span-5" />
          <div className="h-[30rem] animate-pulse bg-[var(--bg-card)] lg:col-span-7" />
        </div>
      </div>
    </section>
  );
}

import { FadeIn } from "@/components/ui/AnimatedReveal";
import { motion } from "framer-motion";

export function HomeContactSection() {
  const t = useTranslations("contact");
  const locale = useLocale();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const { data: homeData, isLoading: isHomeLoading } = useHomeContent();
  const { data: siteSettingsData, isLoading: isSettingsLoading } = useSiteSettings();
  const { mutate: submitContact, isPending } = useSubmitContact();
  const contact = contentObject<ContactContent>(homeData?.data.contact);
  const settings = contentObject<SiteSettingsContent>(
    siteSettingsData?.data ?? homeData?.data.settings
  );

  if (isHomeLoading || isSettingsLoading) return <ContactSkeleton />;
  if (!contact) return null;

  const tag = contentText(contact.tag);
  const title = contentText(contact.title);
  const subtitle = contentText(contact.subtitle);
  const infoTitle = contentText(contact.infoTitle);
  const hours = contentText(contact.hours);
  const whatsappButtonLabel = contentText(contact.whatsappButtonLabel);
  const direction = contentDirection(contact);
  const email = contentText(settings?.email);
  const phone = contentText(settings?.phone);
  const whatsapp = contentText(settings?.whatsapp);
  const whatsappDisplay = contentText(settings?.whatsappDisplay) ?? whatsapp;
  const address = contentText(settings?.address);
  const emailHref = getMailtoHref(email);
  const phoneHref = getTelHref(phone);
  const whatsappHref = getWhatsAppHref(whatsapp);
  const socialLinks = getSocialLinks(settings);
  const hasContactInfo = Boolean(
    infoTitle || hours || emailHref || phoneHref || whatsappHref || address || socialLinks.length
  );
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    submitContact(formData, {
      onSuccess: () => {
        toast.success(t("successMessage"));
        setFormData({ name: "", email: "", phone: "", message: "" });
      },
    });
  };

  return (
    <section className="bg-[var(--bg-primary)] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {title && (
          <div dir={direction}>
            <SectionHeader tag={tag} title={title} subtitle={subtitle} />
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {hasContactInfo && (
            <FadeIn
              direction="up"
              duration={0.8}
              dir={direction}
              className="space-y-8 border border-[var(--accent-sand)] bg-[var(--bg-dark)] p-8 text-[var(--text-light)] shadow-xl lg:col-span-5 sm:p-10"
            >
              {(infoTitle || hours) && (
                <div>
                  {infoTitle && (
                    <h3 className="mb-2 font-serif text-2xl font-bold text-[var(--text-light)]">
                      {infoTitle}
                    </h3>
                  )}
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: 48 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="mb-6 h-0.5 bg-[var(--accent-gold-medium)]"
                  />
                  {hours && <p className="text-xs leading-relaxed text-[var(--text-muted)]">{hours}</p>}
                </div>
              )}

              <div className="space-y-5 text-sm">
                {emailHref && email && (
                  <a
                    href={emailHref}
                    className="flex items-center gap-4 text-[var(--text-light)] transition-colors hover:text-[var(--accent-gold)] group"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-sand)] bg-[var(--bg-card)] text-[var(--accent-gold)] transition-transform duration-300 group-hover:scale-110">
                      <RiMailLine className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase text-[var(--text-muted)]">{t("emailLabel")}</span>
                      <span className="text-xs font-medium sm:text-sm">{email}</span>
                    </div>
                  </a>
                )}

                {phoneHref && phone && (
                  <a
                    href={phoneHref}
                    className="flex items-center gap-4 text-[var(--text-light)] transition-colors hover:text-[var(--accent-gold)] group"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-sand)] bg-[var(--bg-card)] text-[var(--accent-gold)] transition-transform duration-300 group-hover:scale-110">
                      <RiPhoneLine className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase text-[var(--text-muted)]">{t("phoneLabel")}</span>
                      <span className="text-xs font-medium sm:text-sm">{phone}</span>
                    </div>
                  </a>
                )}

                {whatsappHref && whatsappDisplay && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 text-[var(--text-light)] transition-colors hover:text-[var(--accent-gold)] group"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-sand)] bg-[var(--bg-card)] text-emerald-400 transition-transform duration-300 group-hover:scale-110">
                      <RiWhatsappLine className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase text-[var(--text-muted)]">{t("whatsappLabel")}</span>
                      <span className="text-xs font-medium sm:text-sm" dir="ltr">
                        {whatsappDisplay}
                      </span>
                    </div>
                  </a>
                )}

                {address && (
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-sand)] bg-[var(--bg-card)] text-[var(--accent-gold)]">
                      <RiMapPinLine className="h-5 w-5" />
                    </div>
                    <div className="pt-0.5">
                      <span className="block text-[11px] uppercase text-[var(--text-muted)]">
                        {t("addressLabel")}
                      </span>
                      <span className="text-xs font-medium leading-relaxed sm:text-sm">{address}</span>
                    </div>
                  </div>
                )}

                {socialLinks.map((socialLink) => (
                  <a
                    key={socialLink.id ?? `${socialLink.platform}-${socialLink.url}`}
                    href={socialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 text-[var(--text-light)] transition-colors hover:text-[var(--accent-gold)] group"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-sand)] bg-[var(--bg-card)] text-[var(--accent-gold)] transition-transform duration-300 group-hover:scale-110">
                      <SocialIcon platform={socialLink.platform} className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium sm:text-sm">{socialLink.platform}</span>
                  </a>
                ))}
              </div>

              {whatsappHref && (
                <div className="border-t border-[var(--accent-sand)] pt-4">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 bg-emerald-600 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition-all duration-300 hover:bg-emerald-700 hover:shadow-lg active:scale-98"
                    aria-label={t("whatsappDirect")}
                  >
                    <RiWhatsappLine className="h-4 w-4" />
                    {whatsappButtonLabel && <span>{whatsappButtonLabel}</span>}
                  </a>
                </div>
              )}
            </FadeIn>
          )}

          <FadeIn
            direction="up"
            duration={0.8}
            delay={0.15}
            dir={locale === "ar" ? "rtl" : "ltr"}
            className={`${hasContactInfo ? "lg:col-span-7" : "lg:col-span-12"} border border-[var(--accent-sand)] bg-[var(--bg-card)] p-8 shadow-md sm:p-10`}
          >
            <h3 className="mb-6 font-serif text-2xl font-semibold text-[var(--text-primary)]">{t("formTitle")}</h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    {t("name")} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                    className="w-full border border-[var(--accent-sand)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-gold)] focus:outline-hidden"
                    placeholder={t("name")}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    {t("phone")}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
                    className="w-full border border-[var(--accent-sand)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-gold)] focus:outline-hidden"
                    placeholder={t("phone")}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {t("email")}
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                  className="w-full border border-[var(--accent-sand)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-gold)] focus:outline-hidden"
                  placeholder={t("email")}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {t("message")} *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                  className="w-full resize-none border border-[var(--accent-sand)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-gold)] focus:outline-hidden"
                  placeholder={t("message")}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 bg-[var(--bg-dark)] py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-light)] transition-all duration-300 hover:bg-[var(--accent-gold-dark)] hover:shadow-lg active:scale-98 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <RiSendPlaneLine className="h-4 w-4" />
                <span>{isPending ? t("sending") : t("send")}</span>
              </button>
            </form>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
