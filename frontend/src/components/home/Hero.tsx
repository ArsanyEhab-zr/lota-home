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
      className="flex min-h-[82vh] items-center justify-center border-b border-[var(--accent-sand)] bg-[var(--bg-primary)] lg:min-h-[90vh]"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex w-full max-w-4xl flex-col items-center space-y-6 px-4 text-center sm:px-6 lg:px-8">
        <div className="h-7 w-40 animate-pulse bg-[var(--accent-sand)]" />
        <div className="h-14 w-full max-w-2xl animate-pulse bg-[var(--accent-sand)]" />
        <div className="h-6 w-full max-w-xl animate-pulse bg-[var(--accent-sand)]" />
        <div className="flex gap-4">
            <div className="h-12 w-44 animate-pulse bg-[var(--accent-sand)]" />
            <div className="h-12 w-36 animate-pulse bg-[var(--accent-sand)]" />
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
    ? "inline-flex cursor-pointer items-center justify-center gap-3 bg-[var(--hero-foreground)] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--hero-background)] shadow-lg transition-all duration-300 hover:bg-[var(--hero-accent)]"
    : "inline-flex cursor-pointer items-center justify-center border border-[var(--hero-border)] bg-[var(--hero-surface)] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--hero-foreground)] backdrop-blur-sm transition-all duration-300 hover:border-[var(--hero-accent)] hover:bg-[var(--hero-overlay)]";

  const children = (
    <>
      <span>{label}</span>
      {primary && <ArrowIcon className="h-4 w-4" />}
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

export function Hero() {
  const locale = useLocale();
  const { data, isLoading } = useHomeContent();
  const hero = contentObject<HeroContent>(data?.data.hero);

  if (isLoading) return <HeroSkeleton />;

  const title = contentText(hero?.title);
  const subtitle = contentText(hero?.subtitle);
  const tag = contentText(hero?.tag);
  const backgroundImage = hero?.showImage === false
    ? undefined
    : getSafeHttpUrl(hero?.image) ?? "/images/hero-leather.jpg";
  const primaryLabel = contentText(hero?.primaryCtaLabel);
  const primaryLink = getSafeLink(hero?.primaryCtaUrl);
  const secondaryLabel = contentText(hero?.secondaryCtaLabel);
  const secondaryLink = getSafeLink(hero?.secondaryCtaUrl);
  const direction = contentDirection(hero);
  const isRtl = direction === "rtl" || (!direction && locale === "ar");
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;
  const badges = contentItems<{ text?: string }>(hero?.badges)
    .map((badge) => contentText(badge.text))
    .filter((badge): badge is string => Boolean(badge));

  if (!hero || !(title || subtitle || tag || primaryLabel || secondaryLabel || badges.length)) {
    return null;
  }

  const BadgeIcons = [RiShieldStarLine, RiSparkling2Line, RiGiftLine];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: "easeOut" as const },
    },
  };

  return (
    <section className="relative isolate flex min-h-[82vh] w-full items-center overflow-hidden border-b border-[var(--accent-sand)] bg-[var(--hero-background)] lg:min-h-[90vh]">
      {backgroundImage && (
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <Image
            src={backgroundImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      )}
      <div className="hero-image-overlay absolute inset-0 z-10 bg-[var(--hero-overlay)]" />
      <div className="hero-image-vignette absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(16,15,13,0.2)_45%,rgba(16,15,13,0.72)_100%)]" />

      <div className="relative z-20 mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          dir={direction}
          className="mx-auto flex max-w-4xl flex-col items-center space-y-6 text-center sm:space-y-8"
        >
          {tag && (
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 border border-[var(--hero-border)] bg-[var(--hero-surface)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--hero-accent)] shadow-xs backdrop-blur-sm">
                <RiSparkling2Line className="h-3.5 w-3.5 animate-spin text-[var(--hero-accent)]" style={{ animationDuration: "8s" }} />
                <span>{tag}</span>
              </div>
            </motion.div>
          )}

          {title && (
            <motion.h1
              variants={itemVariants}
              className="font-serif text-3xl leading-[1.12] tracking-tight text-[var(--hero-foreground)] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              {title}
            </motion.h1>
          )}

          {subtitle && (
            <motion.p
              variants={itemVariants}
              className="max-w-2xl text-base font-normal leading-relaxed text-[var(--hero-muted)] sm:text-lg md:text-xl"
            >
              {subtitle}
            </motion.p>
          )}

          {(primaryLabel || secondaryLabel) && (
            <motion.div
              variants={itemVariants}
              className="flex w-full flex-col items-stretch justify-center gap-4 pt-2 sm:w-auto sm:flex-row sm:items-center"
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
              className="grid w-full max-w-3xl grid-cols-1 gap-4 border-t border-[var(--hero-border)] pt-6 text-xs text-[var(--hero-muted)] sm:grid-cols-3"
            >
              {badges.map((badge, index) => {
                const BadgeIcon = BadgeIcons[index % BadgeIcons.length];

                return (
                  <motion.div
                    key={`${badge}-${index}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <BadgeIcon className="h-4 w-4 shrink-0 text-[var(--hero-accent)]" />
                    <span className="font-medium">{badge}</span>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
