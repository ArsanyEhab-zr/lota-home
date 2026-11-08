"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { CartItem, Product, ProductVariant } from "@/types";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { useSiteSettings } from "@/hooks/useApi";
import { trackMetaEvent } from "@/lib/metaPixel";

interface CartContextType {
  items: CartItem[];
  isDrawerOpen: boolean;
  totalItemsCount: number;
  subtotal: number;
  deliveryFee?: number;
  isFreeShippingEnabled: boolean;
  freeShippingThreshold?: number;
  freeShippingProgress?: number;
  total?: number;
  currency?: string;
  isPricingLoading: boolean;
  isPricingAvailable: boolean;
  setDeliveryCity: (city: string | null) => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "gazelle_luxury_cart_v1";

function nonNegativeNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [deliveryCity, setDeliveryCity] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const t = useTranslations("common");
  const { data: siteSettingsResponse, isLoading: isPricingLoading } = useSiteSettings();
  const siteSettings = siteSettingsResponse?.data;
  // Keep the legacy behaviour for stores that have not yet returned the flag,
  // while allowing the dashboard to explicitly turn the promotion off.
  const isFreeShippingEnabled = siteSettings?.shipping?.freeShippingEnabled !== false;
  const freeShippingThreshold = isFreeShippingEnabled
    ? nonNegativeNumber(siteSettings?.shipping?.freeThreshold)
    : undefined;
  const deliveryCities = siteSettings?.deliveryCities;
  const configuredDeliveryFee = deliveryCity
    ? nonNegativeNumber(deliveryCities?.find((city) => city.value.toLowerCase() === deliveryCity.toLowerCase())?.deliveryFee)
    : undefined;
  const currency =
    typeof siteSettings?.currency === "string" && siteSettings.currency.trim()
      ? siteSettings.currency.trim()
      : undefined;
  // A free-shipping threshold is optional: a store can charge its standard
  // delivery fee for every order when the promotion is disabled.
  const isPricingAvailable = currency !== undefined && Array.isArray(deliveryCities);

  // Load cart from localStorage on client mount
  useEffect(() => {
    let cancelled = false;

    const restoreCart = () => {
      if (cancelled) return;

      try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && !cancelled) {
            setItems(parsed);
          }
        }
      } catch (e) {
        console.error("Failed to load cart from storage", e);
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    };

    const restoreTimeout = window.setTimeout(restoreCart, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(restoreTimeout);
    };
  }, []);

  // Sync to localStorage on items change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save cart to storage", e);
      }
    }
  }, [items, isLoaded]);

  const addItem = (product: Product, selectedVariant: ProductVariant, quantity = 1) => {
    if (!selectedVariant.inStock) return;
    const qty = Math.max(1, Math.min(quantity, 10));
    const existing = items.find(
      (item) => item.productId === product.id && item.selectedVariant.id === selectedVariant.id
    );
    const addedQuantity = Math.min(qty, 10 - (existing?.quantity ?? 0));
    if (addedQuantity > 0) {
      trackMetaEvent("AddToCart", {
        value: product.price * addedQuantity,
        currency: product.currency.toUpperCase(),
        content_ids: [product.id],
        content_type: "product",
        contents: [{ id: product.id, quantity: addedQuantity, item_price: product.price }],
        num_items: addedQuantity,
      });
    }

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.selectedVariant.id === selectedVariant.id
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = Math.min(updated[existingIndex].quantity + qty, 10);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: updated[existingIndex].unitPrice * newQty,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          productId: product.id,
          product,
          selectedVariant,
          quantity: qty,
          unitPrice: product.price,
          totalPrice: product.price * qty,
        };
        return [newItem, ...prev];
      }
    });

    toast.success(t("addedToCart") || "Added to Bag", {
      style: {
        background: "var(--bg-card)",
        color: "var(--text-light)",
        border: "1px solid var(--accent-gold-deep)",
        borderRadius: "2px",
        fontSize: "14px",
      },
      iconTheme: {
        primary: "var(--accent-gold)",
        secondary: "var(--bg-dark)",
      },
    });

    setIsDrawerOpen(true);
  };

  const updateQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, variantId);
      return;
    }

    const safeQty = Math.min(quantity, 10);
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId && item.selectedVariant.id === variantId) {
          return {
            ...item,
            quantity: safeQty,
            totalPrice: item.unitPrice * safeQty,
          };
        }
        return item;
      })
    );
  };

  const removeItem = (productId: string, variantId: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.selectedVariant.id === variantId)
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemsCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.totalPrice, 0),
    [items]
  );

  const deliveryFee = useMemo(() => {
    if (items.length === 0) return 0;
    if (!isPricingAvailable || configuredDeliveryFee === undefined) {
      return undefined;
    }

    return isFreeShippingEnabled &&
      freeShippingThreshold !== undefined &&
      subtotal >= freeShippingThreshold
      ? 0
      : configuredDeliveryFee;
  }, [
    configuredDeliveryFee,
    freeShippingThreshold,
    isFreeShippingEnabled,
    isPricingAvailable,
    items.length,
    subtotal,
  ]);

  const total = useMemo(
    () => (deliveryFee === undefined ? undefined : subtotal + deliveryFee),
    [deliveryFee, subtotal]
  );

  const freeShippingProgress = useMemo(() => {
    if (
      !isFreeShippingEnabled ||
      !isPricingAvailable ||
      freeShippingThreshold === undefined
    ) {
      return undefined;
    }
    if (freeShippingThreshold === 0 || subtotal >= freeShippingThreshold) return 100;

    return Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  }, [freeShippingThreshold, isFreeShippingEnabled, isPricingAvailable, subtotal]);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen((prev) => !prev);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        totalItemsCount,
        subtotal,
        deliveryFee,
        isFreeShippingEnabled,
        freeShippingThreshold,
        freeShippingProgress,
        total,
        currency,
        isPricingLoading,
        isPricingAvailable,
        setDeliveryCity,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        openDrawer,
        closeDrawer,
        toggleDrawer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
