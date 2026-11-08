"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { RiShoppingBag3Line, RiEyeLine } from "react-icons/ri";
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

  return (
    <div
      className="group relative flex flex-col bg-[var(--bg-card)] border border-[var(--accent-sand)]/70 hover:border-[var(--accent-gold-deep)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container */}
      <Link
        href={`/products/${product.slug}`}
        onNavigate={onOpen}
        className="relative block w-full aspect-4/5 overflow-hidden bg-[var(--bg-secondary)]"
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

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 z-10">
          {product.isNew && (
            <span className="bg-[var(--bg-dark)] text-[var(--text-light)] text-[10px] uppercase tracking-widest font-semibold px-2.5 py-1 shadow-xs transition-transform duration-300 group-hover:scale-105">
              {isRtl ? "جديد" : "New"}
            </span>
          )}
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="bg-[var(--accent-gold-dark)] text-[var(--text-on-accent)] text-[10px] uppercase tracking-widest font-semibold px-2.5 py-1 shadow-xs transition-transform duration-300 group-hover:scale-105">
              {isRtl ? "عرض خاص" : "Exclusive"}
            </span>
          )}
        </div>

        {/* Hover Quick Actions */}
        <div className="media-action-overlay absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-center gap-2 p-3 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={handleQuickAdd}
            disabled={!canAddToCart}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-serif uppercase tracking-wider font-semibold hover:bg-[var(--accent-gold-medium)] hover:text-[var(--bg-primary)] active:scale-95 transition-all duration-200 cursor-pointer shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            title={t("addToCart")}
          >
            <RiShoppingBag3Line className="w-4 h-4" />
            <span>{t("addToCart")}</span>
          </button>
          <span
            className="p-2.5 bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--accent-gold-medium)] hover:text-[var(--bg-primary)] active:scale-95 transition-all duration-200 shadow-md cursor-pointer"
            title={t("viewDetails")}
          >
            <RiEyeLine className="w-4 h-4" />
          </span>
        </div>
      </Link>

      {/* Product Details Info */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          {category ? (
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium">
                {category}
              </span>
            </div>
          ) : null}

          {/* Product Title */}
          <h3 className="font-serif text-base sm:text-lg font-medium text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-gold)] transition-colors duration-300 line-clamp-1 mb-1.5">
            <Link href={`/products/${product.slug}`} onNavigate={onOpen}>{title}</Link>
          </h3>

          {/* Short Tagline */}
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mb-3">{tagline}</p>
        </div>

        {/* Pricing & Mobile Action */}
        <div className="pt-3 border-t border-[var(--accent-sand)]/60 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-serif font-bold text-base text-[var(--text-primary)]">
              {product.price.toLocaleString()} {product.currency}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[var(--text-muted)] line-through">
                {product.compareAtPrice.toLocaleString()} {product.currency}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            onNavigate={onOpen}
            className="text-xs uppercase tracking-wider font-semibold text-[var(--accent-gold)] hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1 group/link"
          >
            <span>{t("viewDetails")}</span>
            <span className="inline-block transition-transform duration-300 group-hover/link:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
