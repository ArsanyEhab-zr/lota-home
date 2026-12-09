"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useHomeContent } from "@/hooks/useApi";
import {
  contentDirection,
  contentObject,
  contentText,
  getSafeHttpUrl,
  type AboutHomeContent,
} from "@/lib/siteContent";
import { RiArrowLeftLine, RiArrowRightLine, RiDoubleQuotesL } from "react-icons/ri";

function AboutSkeleton() {
  return (
    <section className="overflow-hidden border-b border-[var(--accent-sand)] bg-[var(--bg-primary)] py-20 sm:py-28" aria-busy="true">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="aspect-4/5 animate-pulse bg-[var(--bg-secondary)] lg:col-span-6" />
        <div className="space-y-6 lg:col-span-6 sm:space-y-8">
          <div className="h-6 w-32 animate-pulse bg-[var(--accent-sand)]" />
          <div className="h-12 w-4/5 animate-pulse bg-[var(--accent-sand)]" />
          <div className="h-20 w-full animate-pulse bg-[var(--accent-sand)]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-36 animate-pulse bg-[var(--bg-card)]" />
            <div className="h-36 animate-pulse bg-[var(--bg-card)]" />
          </div>
        </div>
      </div>
    </section>
  );
}

import { motion } from "framer-motion";
import { FadeIn } from "@/components/ui/AnimatedReveal";

export function AboutSection() {
  const common = useTranslations("common");
  const locale = useLocale();
  const { data, isLoading } = useHomeContent();
  const about = contentObject<AboutHomeContent>(data?.data.aboutHome ?? data?.data.about);

  if (isLoading) return <AboutSkeleton />;

  const tag = contentText(about?.tag);
  const title = contentText(about?.title);
  const firstParagraph = contentText(about?.p1);
  const secondParagraph = contentText(about?.p2);
  const missionTitle = contentText(about?.missionTitle);
  const missionDescription = contentText(about?.missionDescription);
  const visionTitle = contentText(about?.visionTitle);
  const visionDescription = contentText(about?.visionDescription);
  const showImages = about?.showImages !== false;
  const customPrimary = showImages ? getSafeHttpUrl(about?.primaryImage) : undefined;
  const primaryImage =
    customPrimary ||
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop";
  const customSecondary = showImages ? getSafeHttpUrl(about?.secondaryImage) : undefined;
  const secondaryImage =
    customSecondary ||
    "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop";
  const direction = contentDirection(about);
  const isRtl = direction === "rtl" || (!direction && locale === "ar");
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;
  const hasCopy = Boolean(
    tag ||
      title ||
      firstParagraph ||
      secondParagraph ||
      missionTitle ||
      missionDescription ||
      visionTitle ||
      visionDescription
  );

  if (!about || !(hasCopy || primaryImage || secondaryImage)) return null;

  return (
    <section className="overflow-hidden border-b border-[var(--accent-sand)] bg-[var(--bg-primary)] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {primaryImage && (
          <motion.div
            initial={{ opacity: 0, x: isRtl ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.9, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-2xl shadow-[#0f3d46]/10">
              <Image
                src={primaryImage}
                alt={title ?? ""}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-1000 hover:scale-105"
              />
            </div>

            {secondaryImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -bottom-6 -end-6 hidden aspect-square w-1/2 overflow-hidden rounded-2xl border-4 border-white bg-[var(--bg-card)] shadow-2xl sm:block"
              >
                <Image
                  src={secondaryImage}
                  alt={title ?? ""}
                  fill
                  sizes="25vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-110"
                />
              </motion.div>
            )}
          </motion.div>
        )}

        {hasCopy && (
          <FadeIn
            direction={isRtl ? "left" : "right"}
            duration={0.8}
            delay={0.15}
            dir={direction}
            className={`${primaryImage ? "lg:col-span-6" : "lg:col-span-12"} space-y-6 sm:space-y-8 ${
              direction === "rtl" ? "text-right" : direction === "ltr" ? "text-left" : ""
            }`}
          >
            {(tag || title) && (
              <div>
                {tag && (
                  <span className="mb-3 inline-block border border-[var(--accent-sand)] bg-[var(--bg-secondary)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--accent-gold)]">
                    {tag}
                  </span>
                )}
                {title && (
                  <h2 className="mb-4 font-serif text-2xl leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl md:text-4xl">
                    {title}
                  </h2>
                )}
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: 64 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="mb-6 h-0.5 bg-[var(--accent-gold)]"
                />
              </div>
            )}

            {(firstParagraph || secondParagraph) && (
              <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {firstParagraph && <p>{firstParagraph}</p>}
                {secondParagraph && <p>{secondParagraph}</p>}
              </div>
            )}

            {(missionTitle || missionDescription || visionTitle || visionDescription) && (
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                {(missionTitle || missionDescription) && (
                  <motion.div
                    whileHover={{ y: -4, borderColor: "var(--accent-gold)" }}
                    transition={{ duration: 0.3 }}
                    className="border border-[var(--accent-sand)] bg-[var(--bg-card)] p-5 shadow-xs transition-colors"
                  >
                    <div className="mb-2 flex items-center gap-2 text-[var(--accent-gold)]">
                      <RiDoubleQuotesL className="h-4 w-4" />
                      {missionTitle && (
                        <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {missionTitle}
                        </h4>
                      )}
                    </div>
                    {missionDescription && (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{missionDescription}</p>
                    )}
                  </motion.div>
                )}

                {(visionTitle || visionDescription) && (
                  <motion.div
                    whileHover={{ y: -4, borderColor: "var(--accent-gold)" }}
                    transition={{ duration: 0.3 }}
                    className="border border-[var(--accent-sand)] bg-[var(--bg-card)] p-5 shadow-xs transition-colors"
                  >
                    <div className="mb-2 flex items-center gap-2 text-[var(--accent-gold)]">
                      <RiDoubleQuotesL className="h-4 w-4" />
                      {visionTitle && (
                        <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {visionTitle}
                        </h4>
                      )}
                    </div>
                    {visionDescription && (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{visionDescription}</p>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 border-b-2 border-[var(--text-primary)] pb-1 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-all hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
              >
                <span>{common("viewDetails")}</span>
                <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </FadeIn>
        )}
      </div>
    </section>
  );
}
