"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { variantLabel } from "@/lib/variantLabel";
import { RiCloseLine, RiDeleteBin6Line, RiShoppingBag3Line, RiTruckLine, RiArrowRightLine, RiArrowLeftLine } from "react-icons/ri";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
    isFreeShippingEnabled,
    freeShippingThreshold,
    freeShippingProgress,
    currency,
    isPricingLoading,
    isPricingAvailable,
  } = useCart();

  const locale = useLocale();
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const isRtl = locale === "ar";

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isDrawerOpen]);

  const hasShippingProgress =
    isFreeShippingEnabled &&
    isPricingAvailable &&
    freeShippingThreshold !== undefined &&
    freeShippingProgress !== undefined;
  const remainingForFreeShipping = hasShippingProgress
    ? Math.max(0, freeShippingThreshold - subtotal)
    : undefined;
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Slide-out Drawer */}
          <motion.div
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className={`relative ${
              isRtl ? "mr-auto" : "ml-auto"
            } w-full max-w-md bg-[var(--bg-primary)] shadow-2xl flex flex-col h-full z-10 border-l border-[var(--accent-sand)]`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--accent-sand)] bg-[var(--bg-primary)]">
              <div className="flex items-center gap-3">
                <RiShoppingBag3Line className="w-5 h-5 text-[var(--accent-gold)]" />
                <h3 className="text-lg font-serif text-[var(--text-primary)] tracking-wide">
                  {t("drawerTitle")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </h3>
              </div>
              <button
                onClick={closeDrawer}
                className="p-2 text-[var(--text-primary)] hover:text-[var(--accent-gold)] hover:bg-[var(--bg-secondary)] transition-colors rounded-full cursor-pointer"
                aria-label="Close cart"
              >
                <RiCloseLine className="w-6 h-6" />
              </button>
            </div>

            {/* Shipping values come only from the CMS settings endpoint. */}
            {isPricingLoading ? (
              <div className="space-y-2 border-b border-[var(--accent-sand)] bg-[var(--bg-secondary)] px-6 py-3.5" aria-busy="true">
                <div className="h-3 w-3/4 animate-pulse bg-[var(--bg-elevated)]" />
                <div className="h-1.5 w-full animate-pulse bg-[var(--bg-elevated)]" />
              </div>
            ) : hasShippingProgress && remainingForFreeShipping !== undefined ? (
              <div className="px-6 py-3.5 bg-[var(--bg-secondary)] border-b border-[var(--accent-sand)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mb-2">
                  <RiTruckLine className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  {remainingForFreeShipping === 0 ? (
                    <span className="font-medium text-[var(--text-primary)]">{t("freeShippingUnlocked")}</span>
                  ) : (
                    <span>
                      {t("freeShippingThreshold", { amount: remainingForFreeShipping.toLocaleString() })}
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-gold-medium)] transition-all duration-500 ease-out"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            ) : null}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[var(--accent-sand)]">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mb-4 text-[var(--accent-gold)]">
                    <RiShoppingBag3Line className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-serif text-[var(--text-primary)] mb-2">{t("emptyTitle")}</h4>
                  <p className="text-sm text-[var(--text-secondary)] max-w-xs mb-6 leading-relaxed">
                    {t("emptySubtitle")}
                  </p>
                  <button
                    onClick={closeDrawer}
                    className="px-6 py-3 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-medium hover:bg-[var(--accent-gold-dark)] transition-colors cursor-pointer"
                  >
                    {t("startShopping")}
                  </button>
                </div>
              ) : (
                items.map((item) => {
                  const productTitle = isRtl ? item.product.titleAr : item.product.title;
                  return (
                    <div key={`${item.productId}-${item.selectedVariant.id}`} className="py-4 flex gap-4">
                      {/* Product Image */}
                      <div className="relative w-20 h-24 shrink-0 bg-[var(--bg-secondary)] overflow-hidden border border-[var(--accent-sand)]">
                        <Image
                          src={item.product.featuredImage || item.selectedVariant.image || ""}
                          alt={productTitle}
                          fill
                          className="object-cover object-center"
                          sizes="80px"
                        />
                      </div>

                      {/* Info & Quantity */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-serif font-medium text-[var(--text-primary)] line-clamp-1">
                              {productTitle}
                            </h4>
                            {variantLabel(item.selectedVariant, locale) && (
                              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                {variantLabel(item.selectedVariant, locale)}
                              </p>
                            )}
                            <button
                              onClick={() => removeItem(item.productId, item.selectedVariant.id)}
                              className="text-[var(--text-muted)] hover:text-red-300 transition-colors p-1"
                              title={tc("delete")}
                              aria-label="Remove item"
                            >
                              <RiDeleteBin6Line className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs font-semibold text-[var(--text-primary)] mt-1.5">
                            {item.unitPrice.toLocaleString()} {item.product.currency}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-[var(--accent-sand)]/60">
                          <div className="flex items-center border border-[var(--border-strong)]/20 bg-[var(--bg-card)]">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.selectedVariant.id,
                                  item.quantity - 1
                                )
                              }
                              className="w-7 h-7 flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer text-sm font-medium"
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-medium text-[var(--text-primary)]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.selectedVariant.id,
                                  item.quantity + 1
                                )
                              }
                              className="w-7 h-7 flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer text-sm font-medium"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs font-serif font-bold text-[var(--accent-gold)]">
                            {item.totalPrice.toLocaleString()} {item.product.currency}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Checkout CTA */}
            {items.length > 0 && (
              <div className="px-6 py-5 bg-[var(--bg-card)] border-t border-[var(--accent-sand)] space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[var(--text-secondary)]">{t("subtotal")}</span>
                  <span className="font-serif font-bold text-lg text-[var(--text-primary)]">
                    {isPricingLoading ? (
                      <span className="inline-block h-5 w-24 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
                    ) : currency ? (
                      `${subtotal.toLocaleString()} ${currency}`
                    ) : (
                      "—"
                    )}
                  </span>
                </div>

                <div className="space-y-2">
                  {isPricingAvailable ? (
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      className="w-full flex items-center justify-center gap-2 py-3.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-medium hover:bg-[var(--accent-gold-dark)] transition-all duration-300"
                    >
                      <span>{t("proceedToCheckout")}</span>
                      <ArrowIcon className="w-4 h-4" />
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 bg-[var(--bg-dark)] py-3.5 text-xs font-medium uppercase tracking-widest text-[var(--text-light)] opacity-50"
                    >
                      {t("proceedToCheckout")}
                    </span>
                  )}
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="w-full flex items-center justify-center py-2.5 bg-[var(--bg-secondary)] text-[var(--text-primary)] text-xs uppercase tracking-widest font-medium hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    {tc("viewDetails")} ({t("title")})
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
