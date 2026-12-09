"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useHomeContent } from "@/hooks/useApi";
import { variantLabel } from "@/lib/variantLabel";
import { trackMetaEvent } from "@/lib/metaPixel";
import {
  contentDirection,
  contentItems,
  contentObject,
  contentText,
  type FooterContent,
  type FooterTrustItem,
} from "@/lib/siteContent";
import { QuantitySelector } from "./QuantitySelector";
import {
  RiShoppingCart2Line,
  RiFlashlightLine,
  RiShieldCheckLine,
  RiTruckLine,
  RiAddLine,
  RiSubtractLine,
} from "react-icons/ri";

interface ProductDetailsProps {
  product: Product;
  selectedVariantId: string | null;
  onSelectVariant: (id: string) => void;
}

function TrustItemIcon({ icon }: { icon?: string }) {
  switch (icon?.trim().toLowerCase()) {
    case "truck":
      return <RiTruckLine className="w-5 h-5 text-[var(--color-peach)] shrink-0" />;
    case "shield":
      return <RiShieldCheckLine className="w-5 h-5 text-[var(--brand-secondary)] shrink-0" />;
    default:
      return null;
  }
}

export function ProductDetails({ product, selectedVariantId, onSelectVariant }: ProductDetailsProps) {
  const locale = useLocale();
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const router = useRouter();
  const { addItem } = useCart();
  const { data: homeContent, isLoading: isTrustItemsLoading } = useHomeContent();
  const lastViewedProduct = useRef<string | null>(null);

  useEffect(() => {
    if (lastViewedProduct.current === product.id) return;
    lastViewedProduct.current = product.id;
    trackMetaEvent("ViewContent", {
      value: product.price,
      currency: product.currency.toUpperCase(),
      content_ids: [product.id],
      content_type: "product",
      contents: [{ id: product.id, quantity: 1, item_price: product.price }],
    });
  }, [product.id, product.price, product.currency]);

  const isRtl = locale === "ar";

  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("specs");
  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId)
    ?? product.variants.find((variant) => variant.inStock)
    ?? product.variants[0];
  const canPurchase = Boolean(selectedVariant?.inStock);
  const showVariants = product.variants.length > 1 || product.variants.some(
    (variant) => variant.name || variant.nameAr || variant.color || variant.colorAr
  );

  const title = isRtl ? product.titleAr : product.title;
  const description = isRtl ? product.descriptionAr : product.description;
  const category = isRtl ? product.categoryAr : product.category;
  const material = contentText(isRtl ? product.materialAr : product.material);
  const hardware = contentText(isRtl ? product.hardwareAr : product.hardware);
  const closure = contentText(isRtl ? product.closureAr : product.closure);
  const strap = contentText(isRtl ? product.strapAr : product.strap);
  const care = contentText(isRtl ? product.careAr : product.care);

  const dimensions = [
    {
      label: locale === "ar" ? "العرض" : "Width",
      value: contentText(product.dimensions.width),
    },
    {
      label: locale === "ar" ? "الارتفاع" : "Height",
      value: contentText(product.dimensions.height),
    },
    {
      label: locale === "ar" ? "العمق" : "Depth",
      value: contentText(product.dimensions.depth),
    },
    { label: t("strap"), value: strap },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const materialDetails = [
    { label: t("material"), value: material },
    { label: t("hardware"), value: hardware },
    { label: t("closure"), value: closure },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const hasSpecifications = dimensions.length > 0;
  const hasMaterialDetails = materialDetails.length > 0;
  const hasCareInstructions = Boolean(care);
  const hasProductDetails = hasSpecifications || hasMaterialDetails || hasCareInstructions;

  const footer = contentObject<FooterContent>(homeContent?.data.footer);
  const trustItems = contentItems<FooterTrustItem>(footer?.trustItems).filter((item) =>
    Boolean(contentText(item.title) || contentText(item.description))
  );
  const trustDirection = contentDirection(footer);

  const handleAddToCart = () => {
    if (!selectedVariant || !selectedVariant.inStock) return;
    addItem(product, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || !selectedVariant.inStock) return;
    addItem(product, selectedVariant, quantity);
    router.push("/checkout");
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion(openAccordion === key ? null : key);
  };

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round((((product.compareAtPrice ?? 0) - product.price) / (product.compareAtPrice ?? 1)) * 100)
    : 0;

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Header Info */}
      <div>
        <div className="flex items-center gap-2.5 mb-2.5 flex-wrap">
          {category ? (
            <span className="inline-block text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-secondary-mint)]/70 px-3 py-1 rounded-full border border-[var(--color-secondary)]/20">
              {category}
            </span>
          ) : null}
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
            {canPurchase ? tc("inStock") : tc("outOfStock")}
          </span>
          {hasDiscount && (
            <span className="rounded-full bg-[var(--accent-coral)] text-white text-[11px] font-bold px-2.5 py-0.5 shadow-2xs">
              {isRtl ? `وفر ${discountPercent}%` : `Save ${discountPercent}%`}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-bold text-[var(--brand-primary)] tracking-tight leading-snug mb-3">
          {title}
        </h1>

        {/* Price */}
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="font-sans text-3xl sm:text-4xl font-extrabold text-[var(--brand-primary)]">
            {product.price.toLocaleString()} {product.currency}
          </span>
          {hasDiscount && (
            <span className="text-base sm:text-lg text-[var(--text-muted)] line-through font-medium">
              {product.compareAtPrice?.toLocaleString()} {product.currency}
            </span>
          )}
        </div>
      </div>

      {/* Description Excerpt */}
      {description ? (
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>
      ) : null}

      {/* Variants (Colors / Models) */}
      {showVariants && (
        <div className="space-y-3 rounded-2xl bg-[var(--bg-secondary)]/50 p-4 border border-[var(--border-subtle)]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
            {isRtl ? "اختر الخيار / الموديل" : "Select Option / Model"}
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label={isRtl ? "الموديلات" : "Options"}>
            {product.variants.map((variant) => {
              const label = variantLabel(variant, locale);
              const swatch = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(variant.colorHex || "")
                ? variant.colorHex
                : null;
              const isSelected = selectedVariant?.id === variant.id;

              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onSelectVariant(variant.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "border-2 border-[var(--brand-primary)] bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-primary)]"
                  } ${variant.inStock ? "" : "opacity-50"}`}
                >
                  {swatch && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10 shadow-2xs"
                      style={{ backgroundColor: swatch }}
                    />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & Action CTAs */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider font-bold text-[var(--brand-primary)]">
            {tc("quantity")}:
          </span>
          <QuantitySelector
            quantity={quantity}
            onIncrease={() => setQuantity((q) => Math.min(10, q + 1))}
            onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={handleAddToCart}
            disabled={!canPurchase}
            className="flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[var(--brand-primary)] text-white text-xs uppercase tracking-widest font-bold hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiShoppingCart2Line className="w-4 h-4" />
            <span>{tc("addToCart")}</span>
          </button>

          <button
            onClick={handleBuyNow}
            disabled={!canPurchase}
            className="flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[var(--accent-coral)] text-white text-xs uppercase tracking-widest font-bold hover:bg-[var(--accent-coral-dark)] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiFlashlightLine className="w-4 h-4" />
            <span>{tc("buyNow")}</span>
          </button>
        </div>
      </div>

      {/* Trust Items Banner */}
      {isTrustItemsLoading ? (
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4" aria-busy="true">
          <div className="h-8 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
          <div className="h-8 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
        </div>
      ) : trustItems.length > 0 ? (
        <div
          dir={trustDirection}
          className="grid grid-cols-1 gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs font-medium text-[var(--text-secondary)] sm:grid-cols-2 shadow-2xs"
        >
          {trustItems.slice(0, 2).map((item, index) => {
            const itemTitle = contentText(item.title);
            const itemDesc = contentText(item.description);

            return (
              <div key={`${item.icon ?? "trust"}-${index}`} className="flex items-center gap-2.5">
                <TrustItemIcon icon={item.icon} />
                <span className="text-[var(--brand-primary)] font-semibold">{itemTitle ?? itemDesc}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Specifications & Technical Details (Soft Cream / Off-White Block for comfortable reading) */}
      {hasProductDetails ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-5 divide-y divide-[var(--border-subtle)] text-sm shadow-xs">
          {/* Accordion 1: Specs & Dimensions */}
          {hasSpecifications ? (
            <div className="pb-3 first:pt-0">
              <button
                onClick={() => toggleAccordion("specs")}
                className="w-full py-2.5 flex items-center justify-between font-sans font-bold text-[var(--brand-primary)] hover:text-[var(--brand-primary-light)] transition-colors cursor-pointer text-sm"
              >
                <span>{t("specifications")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "specs" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "specs" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "specs" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 pb-1 space-y-2 text-xs text-[var(--text-secondary)]">
                      {dimensions.map(({ label, value }, index) => (
                        <div
                          key={label}
                          className={`flex justify-between py-1.5 ${
                            index < dimensions.length - 1 ? "border-b border-[var(--border-subtle)]/70" : ""
                          }`}
                        >
                          <span className="text-[var(--text-secondary)]">{label}:</span>
                          <span className="font-bold text-[var(--brand-primary)]">{value}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}

          {/* Accordion 2: Materials & Hardware */}
          {hasMaterialDetails ? (
            <div className="py-3">
              <button
                onClick={() => toggleAccordion("materials")}
                className="w-full py-2.5 flex items-center justify-between font-sans font-bold text-[var(--brand-primary)] hover:text-[var(--brand-primary-light)] transition-colors cursor-pointer text-sm"
              >
                <span>{t("material")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "materials" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "materials" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "materials" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 pb-1 space-y-2 text-xs text-[var(--text-secondary)]">
                      {materialDetails.map(({ label, value }) => (
                        <div key={label} className="flex justify-between py-1 border-b border-[var(--border-subtle)]/70 last:border-0">
                          <span>{label}:</span>
                          <span className="font-bold text-[var(--brand-primary)]">{value}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}

          {/* Accordion 3: Care & Usage Instructions */}
          {hasCareInstructions ? (
            <div className="pt-3">
              <button
                onClick={() => toggleAccordion("care")}
                className="w-full py-2.5 flex items-center justify-between font-sans font-bold text-[var(--brand-primary)] hover:text-[var(--brand-primary-light)] transition-colors cursor-pointer text-sm"
              >
                <span>{t("care")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "care" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "care" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--brand-primary)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "care" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <p>{care}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
