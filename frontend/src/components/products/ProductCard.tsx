"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { RiShoppingCart2Line, RiEyeLine, RiSparklingLine } from "react-icons/ri";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { CatalogImagePlaceholder } from "@/components/ui/CatalogImagePlaceholder";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  onOpen?: () => void;
}

export function ProductCard({ product, priority = false, onOpen }: ProductCardProps) {
  const locale = useLocale();
  const t = useTranslations("common");
  const { addItem } = useCart();
  const isRtl = locale === "ar";

  const [isHovered, setIsHovered] = useState(false);
  const selectedVariant = product.variants.find((variant) => variant.inStock) ?? product.variants[0];
  const canAddToCart = Boolean(selectedVariant?.inStock);

  const title = isRtl ? product.titleAr : product.title;
  const category = isRtl ? product.categoryAr : product.category;
  const tagline = isRtl ? product.taglineAr : product.tagline;

  const firstVariantImages = product.variants[0]?.images?.length
    ? product.variants[0].images
    : product.variants[0]?.image
      ? [product.variants[0].image]
      : [];
  const productImages = (product.images.length ? product.images : firstVariantImages)
    .map(getSafeHttpUrl)
    .filter((image): image is string => Boolean(image));
  const featuredImage = getSafeHttpUrl(product.featuredImage);

  // Use a secondary catalog image on hover when one is available.
  const displayImage =
    (isHovered ? productImages[1] : undefined) ?? featuredImage ?? productImages[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedVariant || !selectedVariant.inStock) return;
    addItem(product, selectedVariant, 1);
  };

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round((((product.compareAtPrice ?? 0) - product.price) / (product.compareAtPrice ?? 1)) * 100)
    : 0;

  return (
    <div
      className="group relative flex flex-col rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-xs transition-all duration-400 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-[var(--shadow-color)] hover:border-[var(--brand-primary)]/40 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container (Aspect Square for Homeware & Appliances) */}
      <Link
        href={`/products/${product.slug}`}
        onNavigate={onOpen}
        className="relative block w-full aspect-square overflow-hidden bg-[var(--bg-secondary)]"
      >
        {displayImage ? (
          <Image
            src={displayImage}
            alt={title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
          />
        ) : (
          <CatalogImagePlaceholder />
        )}

        {/* Badges (New & Discount Badges in Peach / Coral) */}
        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          {product.isNew && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--accent-peach)] text-white text-[11px] font-bold px-3 py-1 shadow-xs tracking-wide backdrop-blur-2xs">
              <RiSparklingLine className="h-3 w-3" />
              {isRtl ? "جديد" : "New"}
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-full bg-[var(--accent-coral)] text-white text-[11px] font-bold px-3 py-1 shadow-xs tracking-wide">
              {isRtl ? `خصم ${discountPercent}%` : `-${discountPercent}% OFF`}
            </span>
          )}
        </div>

        {/* Quick Action Overlay on Hover */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-center gap-2 p-3.5 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 bg-gradient-to-t from-black/60 via-black/25 to-transparent backdrop-blur-2xs">
          <button
            onClick={handleQuickAdd}
            disabled={!canAddToCart}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-light)] active:scale-95 transition-all duration-200 cursor-pointer shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            title={t("addToCart")}
          >
            <RiShoppingCart2Line className="w-4 h-4" />
            <span>{t("addToCart")}</span>
          </button>
          <span
            className="p-2.5 rounded-xl bg-white/95 dark:bg-[var(--bg-card)]/95 text-[var(--text-primary)] hover:bg-white dark:hover:bg-[var(--bg-elevated)] active:scale-95 transition-all duration-200 shadow-md cursor-pointer ring-1 ring-[var(--border-subtle)]"
            title={t("viewDetails")}
          >
            <RiEyeLine className="w-4 h-4" />
          </span>
        </div>
      </Link>

      {/* Product Information */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Pill */}
          {category ? (
            <div className="mb-2">
              <span className="inline-block text-[11px] font-semibold text-[var(--brand-secondary)] bg-[var(--brand-mint)]/60 dark:bg-[var(--brand-mint)]/80 px-2.5 py-0.5 rounded-full border border-[var(--brand-secondary)]/15">
                {category}
              </span>
            </div>
          ) : null}

          {/* Product Title */}
          <h3 className="font-sans text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug group-hover:text-[var(--brand-primary)] dark:group-hover:text-[var(--brand-primary-light)] transition-colors duration-200 line-clamp-1 mb-1">
            <Link href={`/products/${product.slug}`} onNavigate={onOpen}>
              {title}
            </Link>
          </h3>

          {/* Tagline / Subtitle */}
          {tagline ? (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mb-3">
              {tagline}
            </p>
          ) : null}
        </div>

        {/* Pricing & Link */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-sans font-bold text-base sm:text-lg text-[var(--brand-primary)] dark:text-[var(--brand-primary-light)]">
              {product.price.toLocaleString()} {product.currency}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[var(--text-muted)] line-through font-medium">
                {product.compareAtPrice?.toLocaleString()} {product.currency}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            onNavigate={onOpen}
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--brand-secondary)] hover:bg-[var(--brand-mint)]/40 hover:text-[var(--brand-primary)] transition-all inline-flex items-center gap-1 group/link"
          >
            <span>{t("viewDetails")}</span>
            <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
              {isRtl ? "←" : "→"}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
