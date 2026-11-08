"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useOrderLookup } from "@/hooks/useApi";
import { ApiError, isApiConnectionError } from "@/lib/apiClient";
import { Order } from "@/types";
import toast from "react-hot-toast";
import {
  RiArchiveLine,
  RiArrowRightLine,
  RiSearchLine,
  RiShieldCheckLine,
} from "react-icons/ri";

interface OrdersLookupProps {
  onOrderFound?: (order: Order) => void;
}

/**
 * Lets a customer retrieve an order on another browser with the reference
 * shown after checkout. A successful lookup is also added to this browser's
 * saved-order list by the API hook.
 */
export function OrdersLookup({ onOrderFound }: OrdersLookupProps) {
  const t = useTranslations("orders");
  const locale = useLocale();
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const { mutate: lookupOrder, isPending } = useOrderLookup();

  const handleLookup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reference = orderNumber.trim().toUpperCase();

    if (!reference) {
      toast.error(t("orderNumberRequired"));
      return;
    }

    lookupOrder(reference, {
      onSuccess: (response) => {
        onOrderFound?.(response.data);
        toast.success(t("lookupSuccess"));
        router.push(`/orders/${response.data.orderNumber}`);
      },
      onError: (error) => {
        if (isApiConnectionError(error)) return;

        if (error instanceof ApiError && error.status === 404) {
          toast.error(t("lookupNotFound"));
          return;
        }

        toast.error(t("lookupFailed"));
      },
    });
  };

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--accent-sand)] p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 shrink-0 bg-[var(--bg-primary)] border border-[var(--accent-sand)] text-[var(--accent-gold)] flex items-center justify-center">
          <RiSearchLine className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">{t("lookupTitle")}</h3>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t("lookupSubtitle")}</p>
        </div>
      </div>

      <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
        <label className="sr-only" htmlFor="order-number-lookup">
          {t("orderNumber")}
        </label>
        <input
          id="order-number-lookup"
          type="text"
          required
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder={t("lookupPlaceholder")}
          autoCapitalize="characters"
          className="min-w-0 flex-1 px-4 py-3 bg-[var(--bg-primary)] border border-[var(--accent-sand)] text-sm font-mono uppercase tracking-wide text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex shrink-0 items-center justify-center gap-2 px-6 py-3 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isPending ? <RiArchiveLine className="w-4 h-4 animate-pulse" /> : <RiArrowRightLine className="w-4 h-4" />}
          <span>{isPending ? t("lookingUp") : t("lookupButton")}</span>
        </button>
      </form>

      <div
        className="flex items-center gap-2 border-t border-[var(--accent-sand)] pt-4 text-[11px] text-[var(--text-muted)]"
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <RiShieldCheckLine className="w-4 h-4 shrink-0 text-emerald-400" />
        <span>{t("browserOrdersNotice")}</span>
      </div>
    </div>
  );
}
