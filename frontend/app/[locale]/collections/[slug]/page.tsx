"use client";

import React from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { useCollection } from "@/hooks/useApi";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/SkeletonLoader";
import { Link } from "@/i18n/routing";
import { CatalogImagePlaceholder } from "@/components/ui/CatalogImagePlaceholder";
import { contentPlainText, getSafeHttpUrl } from "@/lib/siteContent";

function CollectionDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="h-[40vh] animate-pulse bg-[var(--bg-secondary)] sm:h-[48vh]" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}

export default function CollectionDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const locale = useLocale();
  const navigation = useTranslations("nav");
  const collectionsTranslations = useTranslations("collections");
  const productsTranslations = useTranslations("products");
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;
  const { data, isLoading } = useCollection(slug);

  if (isLoading) {
    return <CollectionDetailsSkeleton />;
  }

  if (!data) {
    return null;
  }

  const collection = data.data;
  const products = data.products ?? [];
  const title = isRtl ? collection.titleAr : collection.title;
  const description = contentPlainText(isRtl ? collection.descriptionAr : collection.description);
  const image = getSafeHttpUrl(collection.image);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="relative flex h-[40vh] w-full items-center justify-center overflow-hidden bg-[var(--bg-card)] text-center sm:h-[48vh]">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="collection-hero-image scale-105 object-cover object-center"
          />
        ) : (
          <CatalogImagePlaceholder className="bg-[var(--bg-card)] text-[var(--text-muted)]" iconClassName="h-16 w-16" />
        )}
        <div className="media-hero-overlay absolute inset-0" />

        <div className="relative z-10 mx-auto max-w-2xl space-y-3 px-4 text-[var(--media-foreground)]">
          <nav className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--accent-gold)]">
            <Link href="/" className="transition-colors hover:text-[var(--media-foreground)]">
              {navigation("home")}
            </Link>
            <ArrowIcon className="h-3 w-3" />
            <Link href="/collections" className="transition-colors hover:text-[var(--media-foreground)]">
              {navigation("collections")}
            </Link>
          </nav>
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mx-auto max-w-xl text-xs font-light leading-relaxed text-[var(--media-muted)] sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between border-b border-[var(--accent-sand)] pb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            {collectionsTranslations("itemsCount", { count: products.length })}
          </span>
          <Link
            href="/products"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)] transition-colors hover:text-[var(--text-primary)]"
          >
            {navigation("products")}
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="border border-[var(--accent-sand)] bg-[var(--bg-card)] p-8 py-16 text-center">
            <p className="text-sm text-[var(--text-secondary)]">{productsTranslations("noProductsFound")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
