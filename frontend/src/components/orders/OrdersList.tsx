"use client";

import React from "react";
import Image from "next/image";
import { Order, OrderStatus } from "@/types";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { getSafeHttpUrl } from "@/lib/siteContent";
import {
  RiShoppingBag3Line,
  RiTruckLine,
} from "react-icons/ri";

export function OrdersList({ orders }: { orders: Order[] }) {
  const t = useTranslations("orders");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const statusLabels: Record<OrderStatus, string> = {
    Pending: t("status.Pending"),
    Confirmed: t("status.Confirmed"),
    Preparing: t("status.Preparing"),
    Shipped: t("status.Shipped"),
    "Out for Delivery": t("status.Out for Delivery"),
    Delivered: t("status.Delivered"),
    Cancelled: t("status.Cancelled"),
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 bg-[var(--bg-card)] border border-[var(--accent-sand)] p-8 space-y-4 max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-[var(--bg-primary)] border border-[var(--accent-sand)] flex items-center justify-center mx-auto text-[var(--accent-gold)]">
          <RiShoppingBag3Line className="w-8 h-8" />
        </div>
        <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">{t("noOrders")}</h4>
        <Link
          href="/products"
          className="inline-block px-8 py-3.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors"
        >
          {tc("continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orders.map((order) => {
        const itemCount = order.items.reduce((acc, i) => acc + i.quantity, 0);

        return (
          <div
            key={order.id}
            className="bg-[var(--bg-card)] border border-[var(--accent-sand)] hover:border-[var(--accent-gold-deep)] transition-all shadow-xs p-6 space-y-6"
          >
            {/* Header info */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--accent-sand)] pb-4">
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {t("orderNumber")}
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-primary)]">
                  {order.orderNumber}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 bg-[var(--bg-secondary)] text-[var(--accent-gold)] text-xs font-semibold uppercase tracking-wider border border-[var(--accent-sand)]">
                  {statusLabels[order.status]}
                </span>
                <span
                  className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider border ${
                    order.paymentStatus === "Paid"
                      ? "bg-emerald-950/40 text-emerald-200 border-emerald-700/60"
                      : "bg-amber-950/40 text-amber-200 border-amber-700/60"
                  }`}
                >
                  {order.paymentStatus === "Paid" ? t("paid") : t("pendingPayment")}
                </span>
              </div>
            </div>

            {/* Middle Preview Items & Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Product thumbnails */}
              <div className="md:col-span-7 flex items-center gap-3 overflow-x-auto pb-1">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="relative w-16 h-20 bg-[var(--bg-primary)] border border-[var(--accent-sand)] shrink-0 overflow-hidden"
                  >
                    <Image
                      src={getSafeHttpUrl(item.image) || "/logo.png"}
                      alt={isRtl ? item.productTitleAr : item.productTitle}
                      fill
                      sizes="64px"
                      className="object-cover object-center"
                    />
                    {item.quantity > 1 && (
                      <span className="absolute bottom-1 end-1 w-4 h-4 bg-[var(--bg-dark)] text-[var(--text-light)] text-[9px] font-bold rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    )}
                  </div>
                ))}
                <div className="text-xs text-[var(--text-secondary)] ps-2 shrink-0">
                  <span className="font-semibold block">{itemCount} {tc("items")}</span>
                  <span className="text-[var(--text-muted)] block text-[11px]">
                    {new Date(order.createdAt).toLocaleDateString(isRtl ? "ar-EG" : "en-US")}
                  </span>
                </div>
              </div>

              {/* Total & CTAs */}
              <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center md:items-end lg:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)] block uppercase">{tc("total")}</span>
                  <span className="font-serif text-xl font-bold text-[var(--text-primary)]">
                    {order.total.toLocaleString()} {order.currency}
                  </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Link
                    href={`/orders/${order.orderNumber}`}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-wider font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors"
                  >
                    <RiTruckLine className="w-4 h-4" />
                    <span>{tc("trackOrder")}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
