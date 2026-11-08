"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { OrdersList } from "@/components/orders/OrdersList";
import { OrdersLookup } from "@/components/orders/OrdersLookup";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  BROWSER_ORDERS_UPDATED_EVENT,
  getStoredOrders,
} from "@/lib/orderStorage";
import { Order } from "@/types";

function OrdersSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-secondary)]"
        />
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const t = useTranslations("orders");
  const navigation = useTranslations("nav");
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const restoreOrders = () => {
      setOrders(getStoredOrders());
      setIsLoaded(true);
    };

    restoreOrders();
    window.addEventListener(BROWSER_ORDERS_UPDATED_EVENT, restoreOrders);
    window.addEventListener("storage", restoreOrders);

    return () => {
      window.removeEventListener(BROWSER_ORDERS_UPDATED_EVENT, restoreOrders);
      window.removeEventListener("storage", restoreOrders);
    };
  }, []);

  const handleOrderFound = (order: Order) => {
    setOrders((currentOrders) => [
      order,
      ...currentOrders.filter(
        (currentOrder) =>
          currentOrder.id !== order.id && currentOrder.orderNumber !== order.orderNumber
      ),
    ]);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={navigation("orders")}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <div className="space-y-8">
          <OrdersLookup onOrderFound={handleOrderFound} />

          <section className="space-y-4" aria-labelledby="browser-orders-title">
            <div className="text-center space-y-1">
              <h2 id="browser-orders-title" className="font-serif text-2xl font-bold text-[var(--text-primary)]">
                {t("savedOrdersTitle")}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{t("savedOrdersSubtitle")}</p>
            </div>
            {isLoaded ? <OrdersList orders={orders} /> : <OrdersSkeleton />}
          </section>
        </div>
      </div>
    </div>
  );
}
