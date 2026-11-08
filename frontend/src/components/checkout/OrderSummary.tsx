"use client";

import React from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useLocale, useTranslations } from "next-intl";
import { RiTruckLine } from "react-icons/ri";
import { variantLabel } from "@/lib/variantLabel";

export function OrderSummary() {
  const {
    items,
    subtotal,
    deliveryFee,
    isFreeShippingEnabled,
    total,
    currency,
    isPricingLoading,
    isPricingAvailable,
  } = useCart();
  const t = useTranslations("checkout");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";

  return (
    <div className="bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-md space-y-6">
      <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] border-b border-[var(--accent-sand)] pb-4">
        {t("orderSummary")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
      </h3>

      {/* Items List */}
      <div className="space-y-4 max-h-72 overflow-y-auto divide-y divide-[var(--accent-sand)]/60 pe-1">
        {items.map((item) => {
          const productTitle = isRtl ? item.product.titleAr : item.product.title;

          return (
            <div
              key={`${item.productId}-${item.selectedVariant.id}`}
              className="pt-3 first:pt-0 flex items-center gap-3.5"
            >
              <div className="relative w-14 h-16 bg-[var(--bg-secondary)] border border-[var(--accent-sand)] shrink-0 overflow-hidden">
                <Image
                  src={item.product.featuredImage || item.selectedVariant.image || ""}
                  alt={productTitle}
                  fill
                  sizes="60px"
                  className="object-cover object-center"
                />
                <span className="absolute -top-1.5 -end-1.5 w-5 h-5 bg-[var(--bg-dark)] text-[var(--text-light)] text-[10px] font-bold rounded-full flex items-center justify-center border border-[var(--accent-gold-deep)]">
                  {item.quantity}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-serif text-xs font-semibold text-[var(--text-primary)] truncate">
                  {productTitle}
                </h4>
                {variantLabel(item.selectedVariant, locale) && (
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {variantLabel(item.selectedVariant, locale)}
                  </p>
                )}
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {tc("quantity")}: {item.quantity}
                </p>
              </div>

              <div className="text-end shrink-0">
                <span className="font-serif font-bold text-xs text-[var(--text-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-3 w-14 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
                  ) : currency ? (
                    `${item.totalPrice.toLocaleString()} ${currency}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Calculation Breakdown */}
      <div className="pt-4 border-t border-[var(--accent-sand)] space-y-2.5 text-xs">
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>{tc("subtotal")}</span>
          <span className="font-medium text-[var(--text-primary)]">
            {isPricingLoading ? (
              <span className="inline-block h-4 w-20 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
            ) : currency ? (
              `${subtotal.toLocaleString()} ${currency}`
            ) : (
              "—"
            )}
          </span>
        </div>

        <div className="flex justify-between items-center text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <RiTruckLine className="w-4 h-4 text-[var(--accent-gold)]" />
            <span>{t("deliveryFee")}</span>
          </span>
          <span className="font-medium text-[var(--text-primary)]">
            {isPricingLoading ? (
              <span className="inline-block h-4 w-16 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
            ) : isPricingAvailable && deliveryFee !== undefined && currency ? (
              deliveryFee === 0 && isFreeShippingEnabled ? (
                <span className="text-emerald-300 font-semibold uppercase">{tc("free")}</span>
              ) : (
                `${deliveryFee.toLocaleString()} ${currency}`
              )
            ) : (
              "—"
            )}
          </span>
        </div>

        <div className="pt-3 border-t border-[var(--accent-sand)] flex justify-between items-baseline">
          <span className="font-serif text-sm font-bold text-[var(--text-primary)]">{tc("total")}</span>
          <div className="text-end">
            {isPricingLoading ? (
              <span className="block h-8 w-28 animate-pulse bg-[var(--bg-elevated)]" aria-busy="true" />
            ) : isPricingAvailable && total !== undefined && currency ? (
              <span className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)] block">
                {total.toLocaleString()} {currency}
              </span>
            ) : (
              <span className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)] block">—</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
