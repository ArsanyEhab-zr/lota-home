"use client";

import React from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { QuantitySelector } from "@/components/products/QuantitySelector";
import { variantLabel } from "@/lib/variantLabel";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  RiDeleteBin6Line,
  RiShoppingBag3Line,
  RiTruckLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiArrowGoBackLine,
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
        <div className="text-center py-16 px-6 bg-[var(--bg-card)] border border-[var(--accent-sand)] max-w-md mx-auto space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[var(--bg-primary)] border border-[var(--accent-sand)] flex items-center justify-center mx-auto text-[var(--accent-gold)]">
            <RiShoppingBag3Line className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[var(--text-primary)]">{t("emptyTitle")}</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {t("emptySubtitle")}
          </p>
          <Link
            href="/products"
            className="inline-block px-8 py-3.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors shadow-md"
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
          tag={locale === "ar" ? "حقيبة التسوق الفاخرة" : "Luxury Shopping Bag"}
          title={t("title")}
        />

        {/* Shipping values are intentionally withheld until API settings are available. */}
        {isPricingLoading ? (
          <div className="mx-auto mb-8 max-w-3xl space-y-2 border border-[var(--accent-sand)] bg-[var(--bg-secondary)] p-4" aria-busy="true">
            <div className="h-3 w-3/4 animate-pulse bg-[var(--bg-elevated)]" />
            <div className="h-2 w-full animate-pulse bg-[var(--bg-elevated)]" />
          </div>
        ) : hasShippingProgress && remainingForFreeShipping !== undefined ? (
          <div className="mb-8 p-4 bg-[var(--bg-secondary)] border border-[var(--accent-sand)] max-w-3xl mx-auto">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mb-2 font-medium">
              <RiTruckLine className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="text-[var(--text-primary)] font-semibold">{t("freeShippingUnlocked")}</span>
              ) : (
                <span>{t("freeShippingThreshold", { amount: remainingForFreeShipping.toLocaleString() })}</span>
              )}
            </div>
            <div className="w-full h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-gold-medium)] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Cart Items Table / List */}
          <div className="lg:col-span-8 bg-[var(--bg-card)] border border-[var(--accent-sand)] shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--accent-sand)] pb-4">
              <span className="font-serif text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {tc("items")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
              <button
                onClick={clearCart}
                className="text-xs text-[var(--text-muted)] hover:text-red-300 underline transition-colors cursor-pointer"
              >
                {t("clear")}
              </button>
            </div>

            <div className="divide-y divide-[var(--accent-sand)]">
              {items.map((item) => {
                const productTitle = isRtl ? item.product.titleAr : item.product.title;

                return (
                  <div
                    key={`${item.productId}-${item.selectedVariant.id}`}
                    className="py-6 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {/* Image */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative w-20 h-24 bg-[var(--bg-primary)] border border-[var(--accent-sand)] shrink-0 overflow-hidden"
                      >
                        <Image
                          src={item.product.featuredImage || item.selectedVariant.image || ""}
                          alt={productTitle}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      </Link>

                      {/* Title & Specs */}
                      <div>
                        <h3 className="font-serif text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors">
                          <Link href={`/products/${item.product.slug}`}>{productTitle}</Link>
                        </h3>
                        {variantLabel(item.selectedVariant, locale) && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {variantLabel(item.selectedVariant, locale)}
                          </p>
                        )}
                        <p className="text-xs font-semibold text-[var(--text-primary)] mt-1 sm:hidden">
                          {item.unitPrice.toLocaleString()} {item.product.currency}
                        </p>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0">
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
                        <span className="font-serif font-bold text-sm text-[var(--text-primary)] block">
                          {item.totalPrice.toLocaleString()} {item.product.currency}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] block">
                          ({item.quantity} × {item.unitPrice.toLocaleString()})
                        </span>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId, item.selectedVariant.id)}
                        className="p-2 text-[var(--text-muted)] hover:text-red-300 transition-colors"
                        title={t("remove")}
                      >
                        <RiDeleteBin6Line className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-[var(--accent-sand)] flex items-center justify-between">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors"
              >
                <RiArrowGoBackLine className="w-4 h-4" />
                <span>{tc("continueShopping")}</span>
              </Link>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-4 bg-[var(--bg-card)] border border-[var(--accent-sand)] shadow-md p-6 sm:p-8 space-y-6">
            <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] border-b border-[var(--accent-sand)] pb-4">
              {locale === "ar" ? "ملخص الحقيبة" : "Bag Summary"}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>{tc("subtotal")}</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-4 w-20 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : currency ? (
                    `${subtotal.toLocaleString()} ${currency}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>

              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>{tc("shipping")}</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-4 w-16 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : isPricingAvailable && deliveryFee !== undefined && currency ? (
                    deliveryFee === 0 && isFreeShippingEnabled ? (
                      <span className="text-emerald-300 uppercase font-bold">{tc("free")}</span>
                    ) : (
                      `${deliveryFee.toLocaleString()} ${currency}`
                    )
                  ) : (
                    "—"
                  )}
                </span>
              </div>

              <div className="pt-4 border-t border-[var(--accent-sand)] flex justify-between items-baseline">
                <span className="font-serif text-base font-bold text-[var(--text-primary)]">{tc("total")}</span>
                <div className="text-end">
                  {isPricingLoading ? (
                    <span className="block h-8 w-28 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : isPricingAvailable && total !== undefined && currency ? (
                    <span className="font-serif text-2xl font-bold text-[var(--text-primary)] block">
                      {total.toLocaleString()} {currency}
                    </span>
                  ) : (
                    <span className="font-serif text-2xl font-bold text-[var(--text-primary)] block">—</span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push("/checkout")}
              disabled={!isPricingAvailable}
              className="w-full flex items-center justify-center gap-2 py-4 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--accent-gold-dark)] transition-all duration-300 shadow-xl cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{t("proceedToCheckout")}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
