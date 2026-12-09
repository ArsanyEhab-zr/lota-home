"use client";

import React from "react";
import Image from "next/image";
import { Order } from "@/types";
import { useLocale, useTranslations } from "next-intl";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { OrderTrackingTimeline } from "./OrderTrackingTimeline";
import { Link } from "@/i18n/routing";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiMapPinLine,
  RiBankCardLine,
  RiShoppingBag3Line,
} from "react-icons/ri";

export function OrderDetailsView({ order }: { order: Order }) {
  const t = useTranslations("orders");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const BackArrow = isRtl ? RiArrowRightLine : RiArrowLeftLine;

  return (
    <div className="space-y-10">
      {/* Back to Orders Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors"
        >
          <BackArrow className="w-4 h-4" />
          <span>{t("title")}</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">
            {t("orderDate")}: {new Date(order.createdAt).toLocaleDateString(isRtl ? "ar-EG" : "en-US")}
          </span>
        </div>
      </div>

      {/* Live Order Tracking Timeline */}
      <OrderTrackingTimeline
        currentStatus={order.status}
        timeline={order.timeline}
      />

      {/* Main Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Products list */}
        <div className="lg:col-span-7 bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-xs space-y-6">
          <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] border-b border-[var(--accent-sand)] pb-4 flex items-center gap-2">
            <RiShoppingBag3Line className="w-5 h-5 text-[var(--accent-gold)]" />
            <span>{t("itemsOrdered")}</span>
          </h3>

          <div className="divide-y divide-[var(--accent-sand)]">
            {order.items.map((item, idx) => {
              const title = isRtl ? item.productTitleAr : item.productTitle;

              return (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                  <div className="relative w-18 h-22 bg-[var(--bg-primary)] border border-[var(--accent-sand)] shrink-0 overflow-hidden">
                    <Image
                      src={getSafeHttpUrl(item.image) || "/logo.png"}
                      alt={title}
                      fill
                      sizes="80px"
                      className="object-cover object-center"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm font-semibold text-[var(--text-primary)] truncate">
                      {title}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {tc("quantity")}: {item.quantity} × {item.unitPrice.toLocaleString()} {order.currency}
                    </p>
                  </div>

                  <div className="text-end shrink-0">
                    <span className="font-serif font-bold text-sm text-[var(--text-primary)]">
                      {item.totalPrice.toLocaleString()} {order.currency}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing summary */}
          <div className="pt-6 border-t border-[var(--accent-sand)] space-y-2 text-xs">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>{tc("subtotal")}</span>
              <span className="font-medium text-[var(--text-primary)]">
                {order.subtotal.toLocaleString()} {order.currency}
              </span>
            </div>

            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>{tc("shipping")}</span>
              <span className="font-medium text-[var(--text-primary)]">
                {order.deliveryFee === 0 ? tc("free") : `${order.deliveryFee} ${order.currency}`}
              </span>
            </div>

            <div className="pt-3 border-t border-[var(--accent-sand)] flex justify-between items-baseline">
              <span className="font-serif text-base font-bold text-[var(--text-primary)]">{tc("total")}</span>
              <span className="font-serif text-xl font-bold text-[var(--text-primary)]">
                {order.total.toLocaleString()} {order.currency}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Delivery Address & Customer details */}
        <div className="lg:col-span-5 space-y-6">
          {/* Delivery Card */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-xs space-y-4">
            <h3 className="font-serif text-base font-bold text-[var(--text-primary)] flex items-center gap-2 border-b border-[var(--accent-sand)] pb-3">
              <RiMapPinLine className="w-5 h-5 text-[var(--accent-gold)]" />
              <span>{t("deliveryTo")}</span>
            </h3>

            <div className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p className="font-bold text-sm text-[var(--text-primary)]">
                {order.deliveryAddress.fullName || order.customer.fullName}
              </p>
              <p className="text-[var(--text-muted)]" dir="ltr">
                {order.deliveryAddress.phone || order.customer.phone}
              </p>
              <p>
                {order.deliveryAddress.street}
                {order.deliveryAddress.building ? `، مبنى ${order.deliveryAddress.building}` : ""}
                {order.deliveryAddress.floorApartment ? `، شقة ${order.deliveryAddress.floorApartment}` : ""}
              </p>
              <p className="font-semibold text-[var(--text-primary)]">
                {order.deliveryAddress.area ? `${order.deliveryAddress.area}، ` : ""}
                {order.deliveryAddress.city}
              </p>
            </div>
          </div>

          {/* Payment & Contact Card */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-xs space-y-4">
            <h3 className="font-serif text-base font-bold text-[var(--text-primary)] flex items-center gap-2 border-b border-[var(--accent-sand)] pb-3">
              <RiBankCardLine className="w-5 h-5 text-[var(--accent-gold)]" />
              <span>{t("paymentStatus")}</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-[var(--accent-sand)]/40">
                <span className="text-[var(--text-muted)]">{locale === "ar" ? "طريقة الدفع" : "Payment Method"}:</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {order.paymentMethod === "card"
                    ? locale === "ar" ? "بطاقة بنكية (فيزا / ماستركارد)" : "Card"
                    : order.paymentMethod === "wallet"
                    ? locale === "ar" ? "محفظة إلكترونية" : "Mobile Wallet"
                    : locale === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[var(--accent-sand)]/40">
                <span className="text-[var(--text-muted)]">{t("paymentStatus")}:</span>
                <span className={`font-bold ${
                  order.paymentStatus === "Paid"
                    ? "text-emerald-400"
                    : order.paymentStatus === "Failed"
                    ? "text-red-400"
                    : "text-amber-300"
                }`}>
                  {order.paymentStatus === "Paid"
                    ? t("paid")
                    : order.paymentStatus === "Failed"
                    ? (locale === "ar" ? "فشلت عملية الدفع" : "Failed")
                    : t("pendingPayment")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
