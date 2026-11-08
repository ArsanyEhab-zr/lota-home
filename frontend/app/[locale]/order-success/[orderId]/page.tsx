"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useOrder } from "@/hooks/useApi";
import { OrderSuccessView } from "@/components/orders/OrderSuccessView";
import { Link } from "@/i18n/routing";
import { getStoredOrder } from "@/lib/orderStorage";
import { Order } from "@/types";
import { useTranslations } from "next-intl";

function OrderSuccessSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
      <div className="mx-auto h-10 w-2/3 animate-pulse bg-[var(--bg-elevated)]" />
      <div className="h-40 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]" />
      <div className="h-64 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]" />
    </div>
  );
}

export default function OrderSuccessPage() {
  const params = useParams<{ orderId: string }>();
  const t = useTranslations("orders");
  const orderNumber = params.orderId || "";
  const [savedOrder, setSavedOrder] = useState<Order | undefined>();
  const { data, isLoading } = useOrder(orderNumber);
  const order = data?.data ?? savedOrder;

  useEffect(() => {
    const restoreTimeout = window.setTimeout(() => {
      setSavedOrder(getStoredOrder(orderNumber));
    }, 0);

    return () => window.clearTimeout(restoreTimeout);
  }, [orderNumber]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      {isLoading && !order ? (
        <OrderSuccessSkeleton />
      ) : order ? (
        <OrderSuccessView order={order} />
      ) : (
        <div className="mx-auto max-w-lg space-y-4 border border-[var(--accent-sand)] bg-[var(--bg-card)] p-8 text-center shadow-xs">
          <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">{t("lookupNotFound")}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t("lookupSubtitle")}</p>
          <Link
            href="/orders"
            className="inline-flex bg-[var(--bg-dark)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[var(--text-light)] transition-colors hover:bg-[var(--accent-gold-dark)]"
          >
            {t("title")}
          </Link>
        </div>
      )}
    </div>
  );
}
