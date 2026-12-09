"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { useProduct } from "@/hooks/useApi";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductDetails } from "@/components/products/ProductDetails";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Link } from "@/i18n/routing";

function ProductDetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="aspect-square animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] lg:col-span-7" />
      <div className="space-y-5 lg:col-span-5">
        <div className="h-4 w-1/4 rounded-full animate-pulse bg-[var(--bg-elevated)]" />
        <div className="h-10 w-4/5 rounded-xl animate-pulse bg-[var(--bg-elevated)]" />
        <div className="h-8 w-1/3 rounded-lg animate-pulse bg-[var(--bg-elevated)]" />
        <div className="h-24 rounded-2xl animate-pulse bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const locale = useLocale();
  const t = useTranslations("products");
  const navigation = useTranslations("nav");
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;
  const { data, isLoading } = useProduct(slug);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductDetailsSkeleton />
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const product = data.data;
  const related = data.related ?? [];
  const title = isRtl ? product.titleAr : product.title;
  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId)
    ?? product.variants.find((variant) => variant.inStock)
    ?? product.variants[0];
  const variantImages = selectedVariant?.images?.length
    ? selectedVariant.images
    : selectedVariant?.image
      ? [selectedVariant.image]
      : [];
  const galleryImages = product.images.length ? product.images : variantImages;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="mb-8 flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--text-muted)]">
          <Link href="/" className="transition-colors hover:text-[var(--text-primary)]">
            {navigation("home")}
          </Link>
          <ArrowIcon className="h-3.5 w-3.5" />
          <Link href="/products" className="transition-colors hover:text-[var(--text-primary)]">
            {navigation("products")}
          </Link>
          <ArrowIcon className="h-3.5 w-3.5" />
          <span className="max-w-xs truncate font-semibold text-[var(--text-primary)]">{title}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProductGallery key={selectedVariant?.id ?? "product"} images={galleryImages} title={title} />
          </div>
          <div className="lg:col-span-5">
            <ProductDetails product={product} selectedVariantId={selectedVariantId} onSelectVariant={setSelectedVariantId} />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-24 border-t border-[var(--accent-sand)] pt-16">
            <SectionHeader tag={t("sectionTag")} title={t("relatedTitle")} />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {related.slice(0, 3).map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
