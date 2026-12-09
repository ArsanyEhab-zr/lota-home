"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { variantLabel } from "@/lib/variantLabel";
import { getSafeHttpUrl } from "@/lib/siteContent";
import {
  RiCloseLine,
  RiDeleteBin6Line,
  RiShoppingCart2Line,
  RiTruckLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiLockLine,
} from "react-icons/ri";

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
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          {/* Slide-out Drawer */}
          <motion.div
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className={`relative ${
              isRtl ? "mr-auto" : "ml-auto"
            } w-full max-w-md bg-[var(--bg-primary)] shadow-2xl flex flex-col h-full z-10 border-l border-[var(--border-subtle)]`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--brand-primary)]">
                  <RiShoppingCart2Line className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[var(--brand-primary)] font-sans">
                  {t("drawerTitle")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </h3>
              </div>
              <button
                onClick={closeDrawer}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--brand-primary)] hover:bg-[var(--color-secondary-mint)]/40 transition-colors rounded-full cursor-pointer"
                aria-label="Close cart"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping progress bar */}
            {isPricingLoading ? (
              <div className="space-y-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3.5" aria-busy="true">
                <div className="h-3 w-3/4 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
                <div className="h-1.5 w-full animate-pulse rounded-full bg-[var(--bg-elevated)]" />
              </div>
            ) : hasShippingProgress && remainingForFreeShipping !== undefined ? (
              <div className="px-6 py-3 bg-[var(--color-secondary-mint-subtle)] border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs text-[var(--brand-primary)] mb-1.5 font-medium">
                  <RiTruckLine className="w-4 h-4 text-[var(--color-peach)] shrink-0" />
                  {remainingForFreeShipping === 0 ? (
                    <span className="font-bold text-emerald-700">{t("freeShippingUnlocked")}</span>
                  ) : (
                    <span>
                      {t("freeShippingThreshold", { amount: remainingForFreeShipping.toLocaleString() })}
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-card)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                  <div
                    className="h-full bg-gradient-to-r from-[var(--color-peach)] to-[var(--accent-coral)] transition-all duration-500 ease-out"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            ) : null}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-3 divide-y divide-[var(--border-subtle)]">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--color-secondary-mint)] flex items-center justify-center mb-1 text-[var(--brand-primary)]">
                    <RiShoppingCart2Line className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-bold text-[var(--brand-primary)] font-sans">{t("emptyTitle")}</h4>
                  <p className="text-xs text-[var(--text-secondary)] max-w-xs leading-relaxed">
                    {t("emptySubtitle")}
                  </p>
                  <button
                    onClick={closeDrawer}
                    className="mt-2 px-6 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-dark)] transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    {t("startShopping")}
                  </button>
                </div>
              ) : (
                items.map((item) => {
                  const productTitle = isRtl ? item.product.titleAr : item.product.title;
                  return (
                    <div key={`${item.productId}-${item.selectedVariant.id}`} className="py-4 flex gap-3.5 items-center">
                      {/* Mini Thumbnail Image (Aspect Square for Homeware) */}
                      <div className="relative w-18 h-18 sm:w-20 sm:h-20 aspect-square shrink-0 bg-[var(--bg-secondary)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-2xs">
                        <Image
                          src={getSafeHttpUrl(item.product.featuredImage || item.selectedVariant.image) || "/logo.png"}
                          alt={productTitle}
                          fill
                          className="object-cover object-center"
                          sizes="80px"
                        />
                      </div>

                      {/* Info & Quantity */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-xs sm:text-sm font-bold text-[var(--brand-primary)] line-clamp-1 font-sans">
                              {productTitle}
                            </h4>
                            <button
                              onClick={() => removeItem(item.productId, item.selectedVariant.id)}
                              className="text-[var(--text-muted)] hover:text-red-500 transition-colors p-1 cursor-pointer"
                              title={tc("delete")}
                              aria-label="Remove item"
                            >
                              <RiDeleteBin6Line className="w-4 h-4" />
                            </button>
                          </div>
                          {variantLabel(item.selectedVariant, locale) && (
                            <p className="text-[11px] font-medium text-[var(--text-secondary)] mt-0.5">
                              {variantLabel(item.selectedVariant, locale)}
                            </p>
                          )}
                          <p className="text-xs font-bold text-[var(--brand-primary)] mt-1">
                            {item.unitPrice.toLocaleString()} {item.product.currency}
                          </p>
                        </div>

                        {/* Quantity Controls & Item Total */}
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-[var(--border-subtle)]/70">
                          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5 shadow-2xs">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.selectedVariant.id,
                                  item.quantity - 1
                                )
                              }
                              className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--color-secondary-mint)] transition-colors cursor-pointer text-xs font-bold"
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-[var(--brand-primary)] font-sans">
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
                              className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--color-secondary-mint)] transition-colors cursor-pointer text-xs font-bold"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-xs font-bold text-[var(--brand-primary)] font-sans">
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
              <div className="px-6 py-4.5 bg-[var(--bg-card)] border-t border-[var(--border-subtle)] space-y-3.5 shadow-lg">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">{t("subtotal")}</span>
                  <span className="font-sans font-bold text-lg text-[var(--brand-primary)]">
                    {isPricingLoading ? (
                      <span className="inline-block h-5 w-24 animate-pulse rounded-md bg-[var(--bg-elevated)]" aria-busy="true" />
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
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs uppercase tracking-wider font-bold hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                    >
                      <RiLockLine className="w-4 h-4 text-[var(--color-peach)]" />
                      <span>{t("proceedToCheckout")}</span>
                      <ArrowIcon className="w-4 h-4" />
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] py-3.5 text-xs font-bold uppercase tracking-wider text-white opacity-50"
                    >
                      {t("proceedToCheckout")}
                    </span>
                  )}
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="w-full flex items-center justify-center py-2.5 rounded-xl bg-[var(--color-secondary-mint)]/60 text-[var(--brand-primary)] text-xs font-bold hover:bg-[var(--color-secondary-mint)] transition-colors"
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
