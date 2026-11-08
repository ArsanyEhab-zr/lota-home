"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { Order } from "@/types";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { trackMetaEvent } from "@/lib/metaPixel";
import { claimPendingMetaPurchase } from "@/lib/metaPurchase";
import {
  RiCheckboxCircleLine,
  RiTruckLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiShoppingBag3Line,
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
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 space-y-10">
      {/* Celebration Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] border border-[var(--accent-gold-deep)] text-[var(--accent-gold)] flex items-center justify-center mx-auto shadow-md animate-bounce">
          <RiCheckboxCircleLine className="w-10 h-10" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          {t("title")}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed">
          {t("subtitle")}
        </p>
      </div>

      {/* Order Badge Card */}
      <div className="p-6 bg-[var(--bg-card)] border border-[var(--accent-gold-deep)] shadow-md space-y-4 text-center">
        <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
          {t("orderIdLabel")}
        </span>
        <h2 className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-wider">
          {order.orderNumber}
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">{t("emailConfirmNotice")}</p>

        {/* Payment Confirmation Banner */}
        <div className="pt-2">
          {order.paymentStatus === "Paid" ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs font-semibold rounded-full">
              <RiCheckboxCircleLine className="w-4 h-4" />
              <span>
                {locale === "ar"
                  ? "تم تأكيد الدفع الإلكتروني بنجاح (مدفوع)"
                  : "Online Payment Confirmed (Paid)"}
              </span>
            </div>
          ) : order.paymentMethod === "cod" ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--accent-sand)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-xs font-semibold rounded-full">
              <span>
                {locale === "ar"
                  ? "طريقة الدفع: نقدًا عند الاستلام"
                  : "Payment Method: Cash on Delivery"}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-semibold rounded-full">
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
      <div className="bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-xs space-y-6">
        <div className="flex justify-between items-center border-b border-[var(--accent-sand)] pb-4">
          <h3 className="font-serif text-base font-bold text-[var(--text-primary)]">
            {to("orderDetails")}
          </h3>
          <span className="font-serif text-base font-bold text-[var(--text-primary)]">
            {order.total.toLocaleString()} {order.currency}
          </span>
        </div>

        {/* Ordered items preview */}
        <div className="divide-y divide-[var(--accent-sand)]/60">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5">
              <div className="relative w-14 h-16 bg-[var(--bg-primary)] border border-[var(--accent-sand)] shrink-0 overflow-hidden">
                <Image
                  src={item.image}
                  alt={isRtl ? item.productTitleAr : item.productTitle}
                  fill
                  sizes="56px"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-serif text-xs font-semibold text-[var(--text-primary)] truncate">
                  {isRtl ? item.productTitleAr : item.productTitle}
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isRtl ? item.variantNameAr : item.variantName} × {item.quantity}
                </p>
              </div>
              <span className="text-xs font-bold font-serif text-[var(--text-primary)]">
                {item.totalPrice.toLocaleString()} {order.currency}
              </span>
            </div>
          ))}
        </div>

        {/* Address */}
        <div className="pt-4 border-t border-[var(--accent-sand)] text-xs text-[var(--text-secondary)] space-y-1">
          <span className="font-bold text-[var(--text-primary)] block mb-1">{to("deliveryTo")}:</span>
          <p>{order.deliveryAddress.fullName} ({order.deliveryAddress.phone})</p>
          <p>{order.deliveryAddress.street}, {order.deliveryAddress.city}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          href={`/orders/${order.orderNumber}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors shadow-lg"
        >
          <RiTruckLine className="w-4 h-4" />
          <span>{t("trackOrderCta")}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>

        <Link
          href="/products"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--bg-primary)] border border-[var(--border-strong)]/30 text-[var(--text-primary)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--bg-secondary)] transition-colors"
        >
          <RiShoppingBag3Line className="w-4 h-4" />
          <span>{t("continueShoppingCta")}</span>
        </Link>
      </div>
    </div>
  );
}
