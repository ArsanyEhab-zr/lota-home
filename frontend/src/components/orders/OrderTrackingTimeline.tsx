"use client";

import React from "react";
import { OrderStatus, OrderTimelineEvent } from "@/types";
import { useLocale, useTranslations } from "next-intl";
import {
  RiFileTextLine,
  RiCheckLine,
  RiGiftLine,
  RiTruckLine,
  RiUserLocationLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
} from "react-icons/ri";

interface OrderTrackingTimelineProps {
  currentStatus: OrderStatus;
  timeline?: OrderTimelineEvent[];
}

const statusOrder: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export function OrderTrackingTimeline({
  currentStatus,
  timeline = [],
}: OrderTrackingTimelineProps) {
  const t = useTranslations("orders");
  const locale = useLocale();
  const statusLabels: Record<OrderStatus, string> = {
    Pending: t("status.Pending"),
    Confirmed: t("status.Confirmed"),
    Preparing: t("status.Preparing"),
    Shipped: t("status.Shipped"),
    "Out for Delivery": t("status.Out for Delivery"),
    Delivered: t("status.Delivered"),
    Cancelled: t("status.Cancelled"),
  };

  if (currentStatus === "Cancelled") {
    return (
      <div className="p-6 bg-red-950/40 border border-red-800/60 text-center space-y-2">
        <RiCloseCircleLine className="w-8 h-8 text-red-400 mx-auto" />
        <h4 className="font-serif font-bold text-red-200 text-base">
          {t("status.Cancelled")}
        </h4>
        <p className="text-xs text-red-400">
          {locale === "ar"
            ? "تم إلغاء هذا الطلب. إذا كان لديكِ أي استفسار، يرجى التواصل مع خدمة العملاء."
            : "This order has been cancelled. Please contact concierge if you need assistance."}
        </p>
      </div>
    );
  }

  const currentIndex = statusOrder.indexOf(currentStatus);
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  const steps = [
    { key: "Pending" as OrderStatus, label: t("timeline.placed"), icon: RiFileTextLine },
    { key: "Confirmed" as OrderStatus, label: t("timeline.confirmed"), icon: RiCheckLine },
    { key: "Preparing" as OrderStatus, label: t("timeline.preparing"), icon: RiGiftLine },
    { key: "Shipped" as OrderStatus, label: t("timeline.shipped"), icon: RiTruckLine },
    { key: "Out for Delivery" as OrderStatus, label: t("timeline.outForDelivery"), icon: RiUserLocationLine },
    { key: "Delivered" as OrderStatus, label: t("timeline.delivered"), icon: RiCheckboxCircleLine },
  ];

  return (
    <div className="space-y-8 bg-[var(--bg-card)] p-6 sm:p-8 border border-[var(--accent-sand)] shadow-xs">
      <div className="flex items-center justify-between border-b border-[var(--accent-sand)] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">
            {t("orderStatus")}
          </span>
          <span className="font-serif text-lg font-bold text-[var(--text-primary)]">
            {statusLabels[currentStatus]}
          </span>
        </div>
        <span className="px-3 py-1 bg-[var(--bg-secondary)] text-[var(--accent-gold)] text-xs font-semibold uppercase tracking-wider border border-[var(--accent-sand)]">
          {currentStatus}
        </span>
      </div>

      {/* Stepper Progress Bar for Desktop & Tablet */}
      <div className="relative">
        <div className="hidden md:flex items-center justify-between relative z-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div
                key={step.key}
                className="flex flex-col items-center text-center max-w-[100px]"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isCompleted
                      ? "bg-[var(--bg-dark)] border-[var(--border-strong)] text-[var(--text-light)] shadow-md"
                      : "bg-[var(--bg-primary)] border-[var(--accent-sand)] text-[var(--text-muted)]"
                  } ${isCurrent ? "ring-4 ring-[var(--accent-gold-deep)]/30 scale-110" : ""}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`mt-2 text-xs font-serif leading-tight ${
                    isCompleted ? "font-bold text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Background Connecting Line (Desktop) */}
        <div className="hidden md:block absolute top-5 start-8 end-8 h-[2px] bg-[var(--bg-elevated)] -z-0">
          <div
            className="h-full bg-[var(--bg-dark)] transition-all duration-700 ease-out"
            style={{
              width: `${(activeIndex / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="md:hidden space-y-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={step.key} className="flex items-start gap-4 relative">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                    isCompleted
                      ? "bg-[var(--bg-dark)] border-[var(--border-strong)] text-[var(--text-light)]"
                      : "bg-[var(--bg-primary)] border-[var(--accent-sand)] text-[var(--text-muted)]"
                  } ${isCurrent ? "ring-2 ring-[var(--accent-gold-deep)]" : ""}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4
                    className={`text-xs font-serif ${
                      isCompleted ? "font-bold text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {step.label}
                  </h4>
                  {isCurrent && (
                    <span className="text-[10px] text-[var(--accent-gold)] font-semibold block">
                      {locale === "ar" ? "الحالة الحالية" : "Current Step"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline Detailed Events if available */}
      {timeline.length > 0 && (
        <div className="pt-6 border-t border-[var(--accent-sand)] space-y-3">
          <h4 className="font-serif text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            {locale === "ar" ? "سجل تحديثات الشحنة" : "Tracking History"}
          </h4>
          <div className="space-y-2">
            {timeline.map((event, idx) => {
              const eventNote = locale === "ar" ? event.noteAr || event.note : event.note;
              return (
                <div
                  key={idx}
                  className="flex items-start justify-between text-xs p-2.5 bg-[var(--bg-primary)] border border-[var(--accent-sand)]"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-[var(--text-primary)] block">
                      {statusLabels[event.status]}
                    </span>
                    <p className="text-[var(--text-secondary)]">{eventNote}</p>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0 ps-2" dir="ltr">
                    {new Date(event.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
