"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useCollections } from "@/hooks/useApi";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CatalogImagePlaceholder } from "@/components/ui/CatalogImagePlaceholder";
import { contentPlainText, getSafeHttpUrl } from "@/lib/siteContent";
import { RiArrowRightLine, RiArrowLeftLine } from "react-icons/ri";

import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui/AnimatedReveal";

export function CollectionsSection() {
  const t = useTranslations("collections");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const { data, isLoading } = useCollections();
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  const collections = data?.data || [];

  return (
    <section className="border-b border-[var(--accent-sand)] bg-[var(--bg-primary)] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={t("sectionTag")}
          title={t("sectionTitle")}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-4/5 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]"
              />
            ))}
          </div>
        ) : (
          <StaggerContainer
            stagger={0.12}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {collections.slice(0, 6).map((col) => {
              const title = isRtl ? col.titleAr : col.title;
              const description = contentPlainText(isRtl ? col.descriptionAr : col.description);
              const image = getSafeHttpUrl(col.image);

              return (
                <StaggerItem key={col.id}>
                  <Link
                    href={`/products?collection=${col.slug}`}
                    className="group relative block aspect-4/5 overflow-hidden border border-[var(--accent-sand)] bg-[var(--bg-card)] shadow-md transition-all duration-500 hover:-translate-y-2 hover:border-[var(--accent-gold)] hover:shadow-2xl"
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-110"
                      />
                    ) : (
                      <CatalogImagePlaceholder className="bg-[var(--bg-card)] text-[var(--text-muted)]" />
                    )}

                    {/* Dark Elegant Gradient Overlay */}
                    <div className="media-overlay absolute inset-0 transition-opacity duration-500" />

                    {/* Card Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-6 text-[var(--media-foreground)] sm:p-8">
                      <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--accent-gold)] transition-transform duration-300 group-hover:-translate-y-0.5">
                        {t("itemsCount", { count: col.itemCount })}
                      </span>
                      <h3 className="mb-2 font-serif text-xl font-semibold leading-tight transition-colors group-hover:text-[var(--accent-gold)] sm:text-2xl">
                        {title}
                      </h3>
                      {description ? (
                        <p className="mb-4 line-clamp-2 text-xs font-light leading-relaxed text-[var(--media-muted)] transition-opacity duration-300 group-hover:text-[var(--media-foreground)]">
                          {description}
                        </p>
                      ) : null}

                      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--media-foreground)] transition-colors group-hover:text-[var(--accent-gold)]">
                        <span>{t("viewCollection")}</span>
                        <ArrowIcon className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}

        <FadeIn delay={0.3} className="mt-14 text-center">
          <Link
            href="/collections"
            className="inline-flex items-center justify-center border border-[var(--accent-sand)] bg-transparent px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)] transition-all duration-300 hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] hover:shadow-lg"
          >
            <span>{tc("viewAllCollections")}</span>
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}
