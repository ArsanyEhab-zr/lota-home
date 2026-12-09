"use client";

import React from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { QuantitySelector } from "@/components/products/QuantitySelector";
import { variantLabel } from "@/lib/variantLabel";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  RiDeleteBin6Line,
  RiShoppingCart2Line,
  RiTruckLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiLockLine,
} from "react-icons/ri";

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    deliveryFee,
    isFreeShippingEnabled,
    freeShippingThreshold,
    freeShippingProgress,
    total,
    currency,
    isPricingLoading,
    isPricingAvailable,
  } = useCart();

  const locale = useLocale();
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const isRtl = locale === "ar";
  const router = useRouter();
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  const hasShippingProgress =
    isFreeShippingEnabled &&
    isPricingAvailable &&
    freeShippingThreshold !== undefined &&
    freeShippingProgress !== undefined;
  const remainingForFreeShipping = hasShippingProgress
    ? Math.max(0, freeShippingThreshold - subtotal)
    : undefined;

  if (items.length === 0) {
    return (
      <div className="py-20 bg-[var(--bg-primary)] min-h-[70vh] flex items-center justify-center">
        <div className="text-center py-16 px-6 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl max-w-md mx-auto space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-secondary-mint)] flex items-center justify-center mx-auto text-[var(--brand-primary)]">
            <RiShoppingCart2Line className="w-8 h-8" />
          </div>
          <h2 className="font-sans text-xl font-bold text-[var(--brand-primary)]">{t("emptyTitle")}</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {t("emptySubtitle")}
          </p>
          <Link
            href="/products"
            className="inline-block px-8 py-3 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-dark)] transition-all shadow-xs cursor-pointer active:scale-95"
          >
            {t("startShopping")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 bg-[var(--bg-primary)] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={locale === "ar" ? "سلة المشتريات" : "Shopping Cart"}
          title={t("title")}
        />

        {/* Shipping progress notification */}
        {isPricingLoading ? (
          <div className="mx-auto mb-8 max-w-3xl space-y-2 border border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-secondary)] p-4" aria-busy="true">
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
            <div className="h-2 w-full animate-pulse rounded-full bg-[var(--bg-elevated)]" />
          </div>
        ) : hasShippingProgress && remainingForFreeShipping !== undefined ? (
          <div className="mb-8 p-4 bg-[var(--color-secondary-mint-subtle)] border border-[var(--border-subtle)] rounded-2xl max-w-3xl mx-auto shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-[var(--brand-primary)] mb-2 font-medium">
              <RiTruckLine className="w-4 h-4 text-[var(--color-peach)] shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="text-emerald-700 font-bold">{t("freeShippingUnlocked")}</span>
              ) : (
                <span>{t("freeShippingThreshold", { amount: remainingForFreeShipping.toLocaleString() })}</span>
              )}
            </div>
            <div className="w-full h-2 bg-[var(--bg-card)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full bg-gradient-to-r from-[var(--color-peach)] to-[var(--accent-coral)] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Cart Items Table / List */}
          <div className="lg:col-span-8 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <span className="font-sans text-sm font-bold text-[var(--brand-primary)]">
                {tc("items")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
              <button
                onClick={clearCart}
                className="text-xs text-[var(--text-muted)] hover:text-red-500 underline transition-colors cursor-pointer"
              >
                {t("clear")}
              </button>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {items.map((item) => {
                const productTitle = isRtl ? item.product.titleAr : item.product.title;

                return (
                  <div
                    key={`${item.productId}-${item.selectedVariant.id}`}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {/* Mini Thumbnail (Aspect Square for Homeware) */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative w-20 h-20 aspect-square bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl shrink-0 overflow-hidden shadow-2xs"
                      >
                        <Image
                          src={getSafeHttpUrl(item.product.featuredImage || item.selectedVariant.image) || "/logo.png"}
                          alt={productTitle}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      </Link>

                      {/* Title & Specs */}
                      <div>
                        <h3 className="font-sans text-sm sm:text-base font-bold text-[var(--brand-primary)] hover:text-[var(--brand-primary-light)] transition-colors">
                          <Link href={`/products/${item.product.slug}`}>{productTitle}</Link>
                        </h3>
                        {variantLabel(item.selectedVariant, locale) && (
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {variantLabel(item.selectedVariant, locale)}
                          </p>
                        )}
                        <p className="text-xs font-bold text-[var(--brand-primary)] mt-1 sm:hidden">
                          {item.unitPrice.toLocaleString()} {item.product.currency}
                        </p>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-2 sm:pt-0">
                      <QuantitySelector
                        quantity={item.quantity}
                        onIncrease={() =>
                          updateQuantity(
                            item.productId,
                            item.selectedVariant.id,
                            item.quantity + 1
                          )
                        }
                        onDecrease={() =>
                          updateQuantity(
                            item.productId,
                            item.selectedVariant.id,
                            item.quantity - 1
                          )
                        }
                      />

                      <div className="text-end min-w-[90px]">
                        <span className="font-sans font-bold text-sm text-[var(--brand-primary)] block">
                          {item.totalPrice.toLocaleString()} {item.product.currency}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] block">
                          ({item.quantity} × {item.unitPrice.toLocaleString()})
                        </span>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId, item.selectedVariant.id)}
                        className="p-2 text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
                        title={t("remove")}
                      >
                        <RiDeleteBin6Line className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Summary Column */}
          <div className="lg:col-span-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
            <h3 className="font-sans text-base font-bold text-[var(--brand-primary)] border-b border-[var(--border-subtle)] pb-4">
              {tc("total")}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>{t("subtotal")}</span>
                <span className="font-bold text-[var(--brand-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-4 w-20 animate-pulse rounded-md bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : currency ? (
                    `${subtotal.toLocaleString()} ${currency}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>

              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>{tc("shipping")}</span>
                <span className="font-medium text-[var(--brand-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-4 w-16 animate-pulse rounded-md bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : deliveryFee === 0 ? (
                    <span className="text-emerald-700 font-bold">{tc("free")}</span>
                  ) : deliveryFee !== undefined && currency ? (
                    `${deliveryFee.toLocaleString()} ${currency}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-between items-baseline">
                <span className="font-bold text-sm text-[var(--brand-primary)]">{tc("total")}</span>
                <span className="font-sans font-extrabold text-xl text-[var(--brand-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-6 w-24 animate-pulse rounded-md bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : total !== undefined && currency ? (
                    `${total.toLocaleString()} ${currency}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <div className="space-y-2.5 pt-2">
              {isPricingAvailable ? (
                <button
                  onClick={() => router.push("/checkout")}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs uppercase tracking-wider font-bold hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                >
                  <RiLockLine className="w-4 h-4 text-[var(--color-peach)]" />
                  <span>{tc("checkout")}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] py-3.5 text-xs font-bold uppercase tracking-wider text-white opacity-50"
                >
                  {tc("checkout")}
                </button>
              )}

              <Link
                href="/products"
                className="w-full flex items-center justify-center py-2.5 rounded-xl bg-[var(--color-secondary-mint)]/60 text-[var(--brand-primary)] text-xs font-bold hover:bg-[var(--color-secondary-mint)] transition-colors text-center"
              >
                {tc("continueShopping")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
