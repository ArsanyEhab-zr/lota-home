"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useHomeContent } from "@/hooks/useApi";
import {
  contentDirection,
  contentItems,
  contentObject,
  contentText,
  getSafeHttpUrl,
  getSafeLink,
  type HeroContent,
  type SafeLink,
} from "@/lib/siteContent";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiGiftLine,
  RiShieldStarLine,
  RiSparkling2Line,
} from "react-icons/ri";

function HeroSkeleton() {
  return (
    <section
      className="flex min-h-[75vh] items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] lg:min-h-[82vh]"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="space-y-6 lg:col-span-7">
          <div className="h-7 w-40 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
          <div className="h-14 w-full max-w-xl animate-pulse rounded-2xl bg-[var(--bg-elevated)]" />
          <div className="h-6 w-full max-w-md animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
          <div className="flex gap-4">
            <div className="h-12 w-40 animate-pulse rounded-2xl bg-[var(--bg-elevated)]" />
            <div className="h-12 w-36 animate-pulse rounded-2xl bg-[var(--bg-elevated)]" />
          </div>
        </div>
        <div className="hidden lg:col-span-5 lg:flex justify-center">
          <div className="h-96 w-80 animate-pulse rounded-3xl bg-[var(--bg-elevated)]" />
        </div>
      </div>
    </section>
  );
}

function HeroAction({
  label,
  link,
  primary,
  ArrowIcon,
}: {
  label?: string;
  link?: SafeLink;
  primary: boolean;
  ArrowIcon: typeof RiArrowRightLine;
}) {
  if (!label || !link) return null;

  const className = primary
    ? "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[var(--brand-primary)] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[var(--shadow-color)] transition-all duration-300 hover:bg-[var(--brand-primary-light)] hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-98"
    : "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-card)]/80 px-8 py-4 text-sm font-bold text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--brand-primary)] hover:bg-[var(--bg-elevated)] hover:-translate-y-0.5 active:translate-y-0 active:scale-98 backdrop-blur-xs";

  const children = (
    <>
      <span>{label}</span>
      <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </>
  );

  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {children}
    </Link>
  );
}

const HOMEWARE_HERO_IMAGE =
  "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1600&auto=format&fit=crop";

export function Hero() {
  const locale = useLocale();
  const { data, isLoading } = useHomeContent();
  const hero = contentObject<HeroContent>(data?.data.hero);

  // React hooks placed at the very top of component before any conditional returns
  const [failedImage, setFailedImage] = React.useState<string | null>(null);
  const configuredImage = getSafeHttpUrl(hero?.image) || HOMEWARE_HERO_IMAGE;
  const heroSrc = hero?.showImage === false ? "" :
    configuredImage === failedImage ? HOMEWARE_HERO_IMAGE : configuredImage;

  if (isLoading) return <HeroSkeleton />;

  const direction = contentDirection(hero);
  const isRtl = direction === "rtl" || (!direction && locale === "ar");

  // Fallbacks tailored to Lota Home
  const title =
    contentText(hero?.title) ||
    (isRtl ? "أدوات وأجهزة منزلية راقية لحياة عصرية" : "Modern Homeware & Appliances for Everyday Living");
  const subtitle =
    contentText(hero?.subtitle) ||
    (isRtl
      ? "اكتشف تشكيلة لؤطة هوم الحصرية من أجهزة المطبخ الذكية وتجهيزات الضيافة والديكور العصري بأعلى معايير الجودة."
      : "Discover Lota Home's range of smart kitchenware, dining elegance, and lifestyle decor.");
  const tag =
    contentText(hero?.tag) ||
    (isRtl ? "مجموعة لؤطة هوم 2026" : "Lota Home 2026");

  const heroImage = heroSrc;

  const primaryLabel = contentText(hero?.primaryCtaLabel) || (isRtl ? "تسوق الآن" : "Shop Now");
  const primaryLink = getSafeLink(hero?.primaryCtaUrl) || { href: "/products", external: false };
  const secondaryLabel = contentText(hero?.secondaryCtaLabel) || (isRtl ? "تصفح الأقسام" : "Browse Categories");
  const secondaryLink = getSafeLink(hero?.secondaryCtaUrl) || { href: "/products", external: false };

  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  const defaultBadges = isRtl
    ? ["شحن سريع لكافة المحافظات", "ضمان جودة الأجهزة 100%", "استبدال واسترجاع مرن"]
    : ["Fast Nationwide Delivery", "100% Quality Guaranteed", "Hassle-Free Returns"];

  const rawBadges = contentItems<{ text?: string }>(hero?.badges)
    .map((badge) => contentText(badge.text))
    .filter((badge): badge is string => Boolean(badge));

  const badges = rawBadges.length > 0 ? rawBadges : defaultBadges;
  const BadgeIcons = [RiShieldStarLine, RiSparkling2Line, RiGiftLine];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" as const },
    },
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-b from-[var(--bg-secondary)] via-[var(--bg-primary)] to-[var(--bg-secondary)] py-12 sm:py-16 lg:py-24">
      {/* Background Subtle Ambient Lighting */}
      <div
        className="pointer-events-none absolute -top-24 -start-24 h-96 w-96 rounded-full bg-[var(--accent-peach)]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -end-24 h-96 w-96 rounded-full bg-[var(--brand-primary)]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Column 1: Content & Call-To-Action (lg:col-span-7) */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            dir={direction}
            className={`flex flex-col items-center space-y-6 text-center ${
              heroImage ? "lg:col-span-7 lg:items-start lg:text-start" : "lg:col-span-12"
            } sm:space-y-7`}
          >
            {tag && (
              <motion.div variants={itemVariants}>
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-peach)]/30 bg-[var(--accent-peach)]/10 px-4 py-1.5 text-xs font-bold text-[var(--accent-peach-dark)] dark:text-[var(--accent-peach)] shadow-2xs backdrop-blur-xs">
                  <RiSparkling2Line className="h-4 w-4 text-[var(--accent-peach)]" />
                  <span>{tag}</span>
                </div>
              </motion.div>
            )}

            {title && (
              <motion.h1
                variants={itemVariants}
                className="font-sans text-3xl font-extrabold leading-[1.18] tracking-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl lg:text-5xl"
              >
                {title}
              </motion.h1>
            )}

            {subtitle && (
              <motion.p
                variants={itemVariants}
                className="max-w-2xl text-base font-normal leading-relaxed text-[var(--text-secondary)] sm:text-lg"
              >
                {subtitle}
              </motion.p>
            )}

            {(primaryLabel || secondaryLabel) && (
              <motion.div
                variants={itemVariants}
                className="flex w-full flex-col items-stretch justify-center gap-3.5 pt-2 sm:w-auto sm:flex-row sm:items-center lg:justify-start"
              >
                <HeroAction
                  label={primaryLabel}
                  link={primaryLink}
                  primary
                  ArrowIcon={ArrowIcon}
                />
                <HeroAction
                  label={secondaryLabel}
                  link={secondaryLink}
                  primary={false}
                  ArrowIcon={ArrowIcon}
                />
              </motion.div>
            )}

            {badges.length > 0 && (
              <motion.div
                variants={itemVariants}
                className="grid w-full grid-cols-1 gap-3.5 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-secondary)] sm:grid-cols-3"
              >
                {badges.map((badge, index) => {
                  const BadgeIcon = BadgeIcons[index % BadgeIcons.length];

                  return (
                    <div
                      key={`${badge}-${index}`}
                      className="flex items-center justify-center gap-2.5 rounded-2xl bg-[var(--bg-card)]/85 p-3 shadow-2xs ring-1 ring-[var(--border-subtle)] backdrop-blur-xs lg:justify-start transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <BadgeIcon className="h-4 w-4 shrink-0 text-[var(--accent-peach)]" />
                      <span className="font-semibold text-[var(--text-primary)]">{badge}</span>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </motion.div>

          {/* Column 2: Real Next.js Hero Image (lg:col-span-5) */}
          {heroImage && (
            <div className="relative mx-auto flex w-full max-w-sm items-center justify-center py-4 sm:max-w-md lg:col-span-5 lg:max-w-none lg:py-0">
              {/* Ambient Back Glows */}
              <div
                className="pointer-events-none absolute -top-6 -start-6 h-56 w-56 rounded-full bg-[var(--accent-peach)]/15 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-6 -end-6 h-60 w-60 rounded-full bg-[var(--brand-primary)]/15 blur-3xl"
                aria-hidden="true"
              />

              {primaryLink ? (
                primaryLink.external ? (
                  <a
                    href={primaryLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative aspect-4/5 w-full max-w-[420px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--shadow-color)] transition-all duration-500 hover:shadow-3xl hover:border-[var(--brand-primary)]/40 hover:-translate-y-1.5"
                  >
                    <Image
                      src={heroSrc}
                      alt={title || "Lota Home"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                      onError={() => setFailedImage(configuredImage)}
                    />
                    <div className="media-overlay absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-10" />
                  </a>
                ) : (
                  <Link
                    href={primaryLink.href}
                    className="group relative aspect-4/5 w-full max-w-[420px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--shadow-color)] transition-all duration-500 hover:shadow-3xl hover:border-[var(--brand-primary)]/40 hover:-translate-y-1.5"
                  >
                    <Image
                      src={heroSrc}
                      alt={title || "Lota Home"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                      onError={() => setFailedImage(configuredImage)}
                    />
                    <div className="media-overlay absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-10" />
                  </Link>
                )
              ) : (
                <div className="relative aspect-4/5 w-full max-w-[420px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--shadow-color)]">
                  <Image
                    src={heroSrc}
                    alt={title || "Lota Home"}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover object-center transition-transform duration-700 ease-out hover:scale-106"
                    onError={() => setFailedImage(configuredImage)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
