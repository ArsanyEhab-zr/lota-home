"use client";

import React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { useCollections } from "@/hooks/useApi";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Link } from "@/i18n/routing";
import { CatalogImagePlaceholder } from "@/components/ui/CatalogImagePlaceholder";
import { contentPlainText, getSafeHttpUrl } from "@/lib/siteContent";

function CollectionsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="aspect-4/5 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]"
        />
      ))}
    </div>
  );
}

import { StaggerContainer, StaggerItem } from "@/components/ui/AnimatedReveal";

export default function CollectionsPage() {
  const t = useTranslations("collections");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;
  const { data, isLoading } = useCollections();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={t("sectionTag")} title={t("sectionTitle")} />

        {isLoading ? (
          <CollectionsSkeleton />
        ) : data ? (
          <StaggerContainer
            stagger={0.1}
            className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {data.data.map((collection) => {
              const title = isRtl ? collection.titleAr : collection.title;
              const description = contentPlainText(isRtl ? collection.descriptionAr : collection.description);
              const image = getSafeHttpUrl(collection.image);

              return (
                <StaggerItem key={collection.id}>
                  <Link
                    href={`/collections/${collection.slug}`}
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
                    <div className="media-overlay absolute inset-0 transition-opacity duration-500" />
                    <div className="absolute inset-0 flex flex-col justify-end p-6 text-[var(--media-foreground)] sm:p-8">
                      <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--accent-gold)]">
                        {t("itemsCount", { count: collection.itemCount })}
                      </span>
                      <h3 className="mb-2 font-serif text-xl font-semibold leading-tight transition-colors group-hover:text-[var(--accent-gold)] sm:text-2xl">
                        {title}
                      </h3>
                      {description ? (
                        <p className="mb-4 line-clamp-2 text-xs font-light leading-relaxed text-[var(--media-muted)] transition-opacity duration-300 group-hover:text-[var(--media-foreground)]">
                          {description}
                        </p>
                      ) : null}
                      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest transition-colors group-hover:text-[var(--accent-gold)]">
                        <span>{t("viewCollection")}</span>
                        <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        ) : null}
      </div>
    </div>
  );
}
