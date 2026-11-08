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
  RiShoppingBag3Line,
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
      return <RiTruckLine className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />;
    case "shield":
      return <RiShieldCheckLine className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />;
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

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          {category ? (
            <>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)] font-semibold">
                {category}
              </span>
              <span className="text-[var(--text-muted)]">•</span>
            </>
          ) : null}
          <span className="text-xs text-emerald-300 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block animate-pulse" />
            {canPurchase ? tc("inStock") : tc("outOfStock")}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[var(--text-primary)] tracking-tight leading-tight mb-3">
          {title}
        </h1>

        {/* Price */}
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {product.price.toLocaleString()} {product.currency}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-base text-[var(--text-muted)] line-through">
              {product.compareAtPrice.toLocaleString()} {product.currency}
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

      {showVariants && (
        <div className="space-y-3 border-t border-[var(--accent-sand)] pt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            {isRtl ? "اللون" : "color"}
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label={isRtl ? "اللون" : "color"}>
            {product.variants.map((variant) => {
              const label = variantLabel(variant, locale);
              const swatch = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(variant.colorHex || "")
                ? variant.colorHex : null;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onSelectVariant(variant.id)}
                  aria-pressed={selectedVariant?.id === variant.id}
                  className={`inline-flex items-center gap-2 border px-3 py-2 text-sm transition-colors ${selectedVariant?.id === variant.id
                      ? "border-[var(--accent-gold)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                      : "border-[var(--accent-sand)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
                    } ${variant.inStock ? "" : "opacity-50"}`}
                >
                  {swatch && <span className="h-4 w-4 shrink-0 rounded-full border border-[var(--accent-sand)]" style={{ backgroundColor: swatch }} />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & CTAs */}
      <div className="space-y-4 pt-4 border-t border-[var(--accent-sand)]">
        <div className="flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider font-semibold text-[var(--text-primary)]">
            {tc("quantity")}:
          </span>
          <QuantitySelector
            quantity={quantity}
            onIncrease={() => setQuantity((q) => Math.min(10, q + 1))}
            onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleAddToCart}
            disabled={!canPurchase}
            className="flex items-center justify-center gap-2 py-4 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--accent-gold-dark)] active:scale-98 transition-all duration-300 shadow-md cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiShoppingBag3Line className="w-4 h-4" />
            <span>{tc("addToCart")}</span>
          </button>

          <button
            onClick={handleBuyNow}
            disabled={!canPurchase}
            className="flex items-center justify-center gap-2 py-4 bg-[var(--accent-gold-medium)] text-[var(--bg-primary)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--accent-gold-dark)] hover:text-[var(--text-light)] active:scale-98 transition-all duration-300 shadow-md cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiFlashlightLine className="w-4 h-4" />
            <span>{tc("buyNow")}</span>
          </button>
        </div>
      </div>

      {/* Trust information is authored in the dashboard footer settings. */}
      {isTrustItemsLoading ? (
        <div className="grid grid-cols-2 gap-4 border border-[var(--accent-sand)] bg-[var(--bg-secondary)] p-4" aria-busy="true">
          <div className="h-8 animate-pulse bg-[var(--bg-elevated)]" />
          <div className="h-8 animate-pulse bg-[var(--bg-elevated)]" />
        </div>
      ) : trustItems.length > 0 ? (
        <div
          dir={trustDirection}
          className="grid grid-cols-1 gap-4 border border-[var(--accent-sand)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-secondary)] sm:grid-cols-2"
        >
          {trustItems.slice(0, 2).map((item, index) => {
            const itemTitle = contentText(item.title);
            const itemDesc = contentText(item.description);

            return (
              <div key={`${item.icon ?? "trust"}-${index}`} className="flex items-center gap-2.5">
                <TrustItemIcon icon={item.icon} />
                <span>{itemTitle ?? itemDesc}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Specifications & Accordions */}
      {hasProductDetails ? (
        <div className="divide-y divide-[var(--accent-sand)] border-t border-b border-[var(--accent-sand)] text-sm">
          {/* Accordion 1: Specs & Dimensions */}
          {hasSpecifications ? (
            <div>
              <button
                onClick={() => toggleAccordion("specs")}
                className="w-full py-4 flex items-center justify-between font-serif font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
              >
                <span>{t("dimensions")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "specs" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "specs" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "specs" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pb-4 space-y-2 text-xs text-[var(--text-secondary)]">
                      {dimensions.map(({ label, value }, index) => (
                        <div
                          key={label}
                          className={`flex justify-between py-1 ${index < dimensions.length - 1
                              ? "border-b border-[var(--accent-sand)]/40"
                              : ""
                            }`}
                        >
                          <span>{label}:</span>
                          <span className="font-semibold text-[var(--text-primary)]">{value}</span>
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
            <div>
              <button
                onClick={() => toggleAccordion("materials")}
                className="w-full py-4 flex items-center justify-between font-serif font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
              >
                <span>{t("material")} & {t("hardware")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "materials" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "materials" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "materials" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pb-4 space-y-2 text-xs text-[var(--text-secondary)]">
                      {materialDetails.map(({ label, value }) => (
                        <p key={label}>
                          <strong className="text-[var(--text-primary)]">{label}:</strong> {value}
                        </p>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}

          {/* Accordion 3: Care Instructions */}
          {hasCareInstructions ? (
            <div>
              <button
                onClick={() => toggleAccordion("care")}
                className="w-full py-4 flex items-center justify-between font-serif font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
              >
                <span>{t("care")}</span>
                <motion.span
                  animate={{ rotate: openAccordion === "care" ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {openAccordion === "care" ? (
                    <RiSubtractLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  ) : (
                    <RiAddLine className="w-4 h-4 text-[var(--accent-gold)]" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence>
                {openAccordion === "care" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pb-4 text-xs text-[var(--text-secondary)] leading-relaxed">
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
