"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useOrder } from "@/hooks/useApi";
import { OrderDetailsView } from "@/components/orders/OrderDetailsView";
import { Link } from "@/i18n/routing";
import { getStoredOrder } from "@/lib/orderStorage";
import { Order } from "@/types";
import { useTranslations } from "next-intl";

function OrderDetailsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-5 w-32 animate-pulse bg-[var(--bg-elevated)]" />
      <div className="h-72 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-96 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)] lg:col-span-7" />
        <div className="h-72 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)] lg:col-span-5" />
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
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
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {isLoading && !order ? (
          <OrderDetailsSkeleton />
        ) : order ? (
          <OrderDetailsView order={order} />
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
    </div>
  );
}
