"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { Order } from "@/types";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { trackMetaEvent } from "@/lib/metaPixel";
import { claimPendingMetaPurchase } from "@/lib/metaPurchase";
import {
  RiCheckboxCircleLine,
  RiTruckLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiShoppingCart2Line,
} from "react-icons/ri";

export function OrderSuccessView({ order }: { order: Order }) {
  useEffect(() => {
    if (order.status === "Cancelled" || (order.paymentMethod !== "cod" && order.paymentStatus !== "Paid")) return;
    if (!claimPendingMetaPurchase(order.orderNumber)) return;
    trackMetaEvent("Purchase", {
      value: order.total,
      currency: order.currency.toUpperCase(),
      content_ids: order.items.map((item) => item.productId),
      content_type: "product",
      contents: order.items.map((item) => ({ id: item.productId, quantity: item.quantity, item_price: item.unitPrice })),
      num_items: order.items.reduce((count, item) => count + item.quantity, 0),
    }, `purchase_${order.id}`);
  }, [order]);
  const t = useTranslations("orderSuccess");
  const to = useTranslations("orders");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 space-y-8">
      {/* Celebration Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-[var(--brand-mint)] border border-[var(--brand-mint)] text-[var(--brand-primary)] flex items-center justify-center mx-auto shadow-sm">
          <RiCheckboxCircleLine className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--brand-primary)]">
          {t("title")}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed">
          {t("subtitle")}
        </p>
      </div>

      {/* Order Badge Card */}
      <div className="p-6 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-4 text-center">
        <span className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium">
          {t("orderIdLabel")}
        </span>
        <h2 className="font-mono text-2xl sm:text-3xl font-bold text-[var(--brand-primary)] tracking-wider">
          {order.orderNumber}
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">{t("emailConfirmNotice")}</p>

        {/* Payment Confirmation Banner */}
        <div className="pt-2">
          {order.paymentStatus === "Paid" ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full">
              <RiCheckboxCircleLine className="w-4 h-4" />
              <span>
                {locale === "ar"
                  ? "تم تأكيد الدفع الإلكتروني بنجاح (مدفوع)"
                  : "Online Payment Confirmed (Paid)"}
              </span>
            </div>
          ) : order.paymentMethod === "cod" ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--brand-primary)] text-xs font-semibold rounded-full">
              <span>
                {locale === "ar"
                  ? "طريقة الدفع: نقدًا عند الاستلام"
                  : "Payment Method: Cash on Delivery"}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold rounded-full">
              <span>
                {locale === "ar"
                  ? "حالة الدفع: قيد التأكيد"
                  : "Payment Status: Processing Confirmation"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Summary Box */}
      <div className="bg-[var(--bg-card)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-6">
        <div className="flex justify-between items-center border-b border-[var(--border-subtle)] pb-4">
          <h3 className="text-base font-bold text-[var(--brand-primary)]">
            {to("orderDetails")}
          </h3>
          <span className="text-base font-bold text-[var(--brand-primary)]">
            {order.total.toLocaleString()} {order.currency}
          </span>
        </div>

        {/* Ordered items preview */}
        <div className="divide-y divide-[var(--border-subtle)]">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] shrink-0 overflow-hidden">
                <Image
                  src={getSafeHttpUrl(item.image) || "/logo.png"}
                  alt={isRtl ? item.productTitleAr : item.productTitle}
                  fill
                  sizes="64px"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                  {isRtl ? item.productTitleAr : item.productTitle}
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {isRtl ? item.variantNameAr : item.variantName} × {item.quantity}
                </p>
              </div>
              <span className="text-xs sm:text-sm font-bold text-[var(--brand-primary)]">
                {item.totalPrice.toLocaleString()} {order.currency}
              </span>
            </div>
          ))}
        </div>

        {/* Address */}
        <div className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1">
          <span className="font-bold text-[var(--brand-primary)] block mb-1">{to("deliveryTo")}:</span>
          <p>{order.deliveryAddress.fullName} ({order.deliveryAddress.phone})</p>
          <p>{order.deliveryAddress.street}, {order.deliveryAddress.city}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
        <Link
          href={`/orders/${order.orderNumber}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[var(--brand-primary)] text-white text-xs font-bold rounded-2xl hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 shadow-md cursor-pointer"
        >
          <RiTruckLine className="w-4 h-4" />
          <span>{t("trackOrderCta")}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>

        <Link
          href="/products"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--brand-primary)] text-xs font-bold rounded-2xl hover:bg-[var(--bg-secondary)] active:scale-98 transition-all duration-200 cursor-pointer"
        >
          <RiShoppingCart2Line className="w-4 h-4" />
          <span>{t("continueShoppingCta")}</span>
        </Link>
      </div>
    </div>
  );
}
