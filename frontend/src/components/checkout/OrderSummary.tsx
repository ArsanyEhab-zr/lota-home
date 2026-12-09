"use client";

import React from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useLocale, useTranslations } from "next-intl";
import { RiTruckLine } from "react-icons/ri";
import { variantLabel } from "@/lib/variantLabel";
import { getSafeHttpUrl } from "@/lib/siteContent";

export function OrderSummary() {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    currency,
    isPricingLoading,
  } = useCart();
  const t = useTranslations("checkout");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";

  return (
    <div className="bg-[var(--bg-card)] p-6 sm:p-7 rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-6">
      <h3 className="font-sans text-base sm:text-lg font-bold text-[var(--brand-primary)] border-b border-[var(--border-subtle)] pb-4">
        {t("orderSummary")} ({items.reduce((acc, i) => acc + i.quantity, 0)})
      </h3>

      {/* Items List */}
      <div className="space-y-3.5 max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)] pe-1">
        {items.map((item) => {
          const productTitle = isRtl ? item.product.titleAr : item.product.title;

          return (
            <div
              key={`${item.productId}-${item.selectedVariant.id}`}
              className="pt-3.5 first:pt-0 flex items-center gap-3.5"
            >
              {/* Mini Item Thumbnail (Aspect Square for Homeware) */}
              <div className="relative w-14 h-14 aspect-square bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl shrink-0 overflow-hidden shadow-2xs">
                <Image
                  src={getSafeHttpUrl(item.product.featuredImage || item.selectedVariant.image) || "/logo.png"}
                  alt={productTitle}
                  fill
                  sizes="60px"
                  className="object-cover object-center"
                />
                <span className="absolute -top-1 -end-1 w-5 h-5 bg-[var(--brand-primary)] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-2xs">
                  {item.quantity}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-sans text-xs font-bold text-[var(--brand-primary)] truncate">
                  {productTitle}
                </h4>
                {variantLabel(item.selectedVariant, locale) && (
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {variantLabel(item.selectedVariant, locale)}
                  </p>
                )}
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 font-medium">
                  {tc("quantity")}: {item.quantity}
                </p>
              </div>

              <div className="text-end shrink-0">
                <span className="font-sans font-bold text-xs text-[var(--brand-primary)]">
                  {isPricingLoading ? (
                    <span className="inline-block h-3 w-14 animate-pulse rounded-md bg-[var(--bg-elevated)]" aria-busy="true" />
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
      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5 text-xs">
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>{tc("subtotal")}</span>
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

        <div className="flex justify-between items-center text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5">
            <RiTruckLine className="w-4 h-4 text-[var(--color-peach)] shrink-0" />
            <span>{tc("shipping")}</span>
          </div>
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

        {/* Total Highlight */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-between items-baseline">
          <span className="font-bold text-sm text-[var(--brand-primary)]">{tc("total")}</span>
          <span className="font-sans font-extrabold text-xl sm:text-2xl text-[var(--brand-primary)]">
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
    </div>
  );
}
