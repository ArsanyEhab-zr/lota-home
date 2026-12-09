"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useGuest } from "@/context/GuestContext";
import {
  useAddresses,
  useCreateOrder,
  useDeleteAddress,
  useSaveAddress,
  useSiteSettings,
} from "@/hooks/useApi";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { AddressSelector } from "./AddressSelector";
import { PaymentSection } from "./PaymentSection";
import { OrderSummary } from "./OrderSummary";
import { Address, AddressInput, PaymentMethod } from "@/types";
import { isApiConnectionError } from "@/lib/apiClient";
import { trackMetaEvent } from "@/lib/metaPixel";
import { markPendingMetaPurchase } from "@/lib/metaPurchase";
import toast from "react-hot-toast";
import {
  RiUserLine,
  RiShoppingCart2Line,
  RiLockLine,
  RiArrowRightLine,
  RiArrowLeftLine,
} from "react-icons/ri";

const EMPTY_ADDRESSES: Address[] = [];

export function CheckoutForm() {
  const t = useTranslations("checkout");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  const { items, clearCart, isPricingAvailable, currency, total, setDeliveryCity } = useCart();
  const checkoutTracked = useRef(false);

  useEffect(() => {
    if (checkoutTracked.current || !items.length || !currency || total === undefined) return;
    checkoutTracked.current = true;
    trackMetaEvent("InitiateCheckout", {
      value: total,
      currency: currency.toUpperCase(),
      content_ids: items.map((item) => item.productId),
      content_type: "product",
      contents: items.map((item) => ({ id: item.productId, quantity: item.quantity, item_price: item.unitPrice })),
      num_items: items.reduce((count, item) => count + item.quantity, 0),
    });
  }, [items, currency, total]);
  const {
    phone,
    fullName,
    email,
    setCustomerInfo,
  } = useGuest();

  const [customer, setCustomer] = useState({
    fullName: fullName || "",
    phone: phone || "",
    email: email || "",
  });

  const [orderNotes, setOrderNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const customerPhone = customer.phone.trim();
  const isAddressPhoneReady = customerPhone.length >= 8;
  const { data: addressesResponse, isLoading: isAddressesLoading } = useAddresses(
    isAddressPhoneReady ? customerPhone : undefined
  );
  const addresses = addressesResponse?.data ?? EMPTY_ADDRESSES;
  const selectedAddress = useMemo(
    () =>
      addresses.find((address) => address.id === selectedAddressId) ??
      addresses.find((address) => address.isDefault) ??
      addresses[0] ??
      null,
    [addresses, selectedAddressId]
  );

  useEffect(() => {
    setDeliveryCity(selectedAddress?.city ?? null);
    return () => setDeliveryCity(null);
  }, [selectedAddress?.city, setDeliveryCity]);

  const { data: siteSettingsResponse, isLoading: arePaymentMethodsLoading } = useSiteSettings();
  const configuredPaymentMethods = useMemo(() => {
    return siteSettingsResponse?.data.paymentMethods ?? [];
  }, [siteSettingsResponse?.data.paymentMethods]);

  const [preferredPaymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const paymentMethod = configuredPaymentMethods.some(
    (method) => method.id === preferredPaymentMethod && Boolean(method.availableForCheckout ?? method.enabled)
  ) ? preferredPaymentMethod : configuredPaymentMethods.find(
    (method) => Boolean(method.availableForCheckout ?? method.enabled)
  )?.id ?? preferredPaymentMethod;

  const isSelectedPaymentMethodAvailable = useMemo(() => {
    if (arePaymentMethodsLoading) return false;
    const method = configuredPaymentMethods.find((m) => m.id === paymentMethod);
    if (!method) return false;
    return Boolean(method.availableForCheckout ?? method.enabled);
  }, [configuredPaymentMethods, paymentMethod, arePaymentMethodsLoading]);

  const { mutate: createOrder, isPending: isSubmitting } = useCreateOrder();
  const { mutateAsync: saveAddress, isPending: isSavingAddress } = useSaveAddress();
  const { mutateAsync: deleteAddress, isPending: isDeletingAddress } = useDeleteAddress();

  if (items.length === 0) {
    return (
      <div className="py-20 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[var(--brand-mint)] flex items-center justify-center mx-auto text-[var(--brand-primary)]">
          <RiShoppingCart2Line className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[var(--brand-primary)]">{t("errors.cartEmpty")}</h3>
        <button
          onClick={() => router.push("/products")}
          className="px-8 py-3.5 bg-[var(--brand-primary)] text-white text-xs font-bold rounded-2xl hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 shadow-md cursor-pointer"
        >
          {tc("continueShopping")}
        </button>
      </div>
    );
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!customer.fullName.trim()) newErrors.fullName = t("errors.nameRequired");
    if (!customer.phone.trim() || customer.phone.trim().length < 8)
      newErrors.phone = t("errors.phoneRequired");
    if (!selectedAddress || total === undefined) newErrors.address = t("errors.addressRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveNewAddress = async (address: AddressInput) => {
    const response = await saveAddress({ phone: customerPhone, address });

    // The API is the source of truth: it returns the actual numeric ID used for
    // selection, editing, deletion, and the subsequent order payload.
    setSelectedAddressId(response.data.id);
    setCustomerInfo({
      phone: customerPhone,
      fullName: customer.fullName.trim(),
      email: customer.email.trim(),
    });
    setErrors((current) => ({ ...current, address: "" }));
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await deleteAddress({ phone: customerPhone, addressId });
      setSelectedAddressId((current) => (current === addressId ? null : current));
    } catch {
      // Keep the address on screen when deletion fails. Connection failures are
      // announced globally by QueryProvider, and the user can retry safely.
    }
  };

  const handleSelectAddress = (address: Address) => {
    setSelectedAddressId(address.id);
    setErrors((current) => ({ ...current, address: "" }));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !isPricingAvailable ||
      arePaymentMethodsLoading ||
      !isSelectedPaymentMethodAvailable
    ) {
      return;
    }

    if (!validateForm()) {
      toast.error(
        !selectedAddress || total === undefined ? t("errors.addressRequired") : t("errors.nameRequired")
      );
      return;
    }

    // Update guest context state
    setCustomerInfo(customer);

    const payload = {
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
      },
      deliveryAddress: selectedAddress!,
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.selectedVariant.id,
        quantity: item.quantity,
      })),
      paymentMethod,
      orderNotes,
    };

    createOrder(payload, {
      onSuccess: (data) => {
        markPendingMetaPurchase(data.data.orderNumber);
        clearCart();

        const orderData = data.data as (typeof data.data & { paymentUrl?: string | null });
        if (orderData?.paymentUrl) {
          toast.success(
            locale === "ar"
              ? "جاري توجيهكِ إلى صفحة الدفع الآمنة..."
              : "Redirecting to secure payment page..."
          );
          window.location.href = orderData.paymentUrl;
          return;
        }

        toast.success(
          locale === "ar"
            ? "تم تأكيد طلبكِ بنجاح!"
            : "Your order has been placed successfully!"
        );
        router.push(`/order-success/${data.data.orderNumber}`);
      },
      onError: (error) => {
        // Connection failures are announced once by QueryProvider.
        if (isApiConnectionError(error)) return;

        toast.error(error instanceof Error ? error.message : t("errors.paymentFailed"));
      },
    });
  };

  return (
    <form onSubmit={handleSubmitOrder} className="py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Form Columns */}
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1: Customer Information */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h3 className="text-base sm:text-lg font-bold text-[var(--brand-primary)] flex items-center gap-2">
                <RiUserLine className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>{t("customerInfo")}</span>
              </h3>
              <span className="text-[11px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold bg-[var(--brand-mint)]/60 px-3 py-1 rounded-full">
                {locale === "ar" ? "طلب كضيف سريع" : "Express Guest Checkout"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1.5">
                  {t("fullName")} *
                </label>
                <input
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  placeholder={t("fullName")}
                  className={`w-full px-4 py-3 bg-[var(--bg-secondary)] rounded-xl border text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                    errors.fullName ? "border-red-500" : "border-[var(--border-subtle)]"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1.5">
                  {t("phone")} *
                </label>
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder={t("phonePlaceholder")}
                  className={`w-full px-4 py-3 bg-[var(--bg-secondary)] rounded-xl border text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                    errors.phone ? "border-red-500" : "border-[var(--border-subtle)]"
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1.5">
                {t("email")}
              </label>
              <input
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                placeholder="yourname@example.com"
                className="w-full px-4 py-3 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all"
              />
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                {locale === "ar"
                  ? "سنرسل تفاصيل الفاتورة الإلكترونية وتتبع الشحنة إلى هذا البريد"
                  : "We'll send digital order receipt and tracking updates to this email"}
              </p>
            </div>
          </div>

          {/* Step 2: Delivery Addresses */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] shadow-xs">
            <AddressSelector
              addresses={addresses}
              selectedAddress={selectedAddress}
              onSelectAddress={handleSelectAddress}
              onSaveAddress={handleSaveNewAddress}
              onDeleteAddress={handleDeleteAddress}
              defaultPhone={customer.phone}
              defaultFullName={customer.fullName}
              isPhoneReady={isAddressPhoneReady}
              isLoading={isAddressesLoading}
              isSaving={isSavingAddress}
              isDeleting={isDeletingAddress}
            />
            {errors.address && (
              <p className="text-xs text-red-400 font-medium mt-2">{errors.address}</p>
            )}
          </div>

          {/* Step 3: Payment Section */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] shadow-xs">
            <PaymentSection value={paymentMethod} onChange={setPaymentMethod} />
          </div>

          {/* Step 4: Optional Delivery Instructions */}
          <div className="bg-[var(--bg-card)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {t("orderNotes")}
            </label>
            <textarea
              rows={3}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder={locale === "ar" ? "أي تعليمات خاصة لمندوب التوصيل..." : "Special delivery notes or gate codes..."}
              className="w-full px-4 py-3 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden resize-none transition-all"
            />
          </div>
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 space-y-6">
          <OrderSummary />

          {/* Place Order CTA */}
          <div className="space-y-3">
            <button
              type="submit"
              disabled={
                isSubmitting ||
                !isPricingAvailable ||
                arePaymentMethodsLoading ||
                !isSelectedPaymentMethodAvailable
              }
              className="w-full flex items-center justify-center gap-3 py-4 bg-[var(--brand-primary)] text-white text-sm font-bold rounded-2xl hover:bg-[var(--brand-primary-dark)] active:scale-98 transition-all duration-200 disabled:opacity-50 shadow-lg hover:shadow-xl cursor-pointer"
            >
              <RiLockLine className="w-4 h-4 text-[var(--brand-peach)]" />
              <span>
                {isSubmitting
                  ? t("processingOrder")
                  : paymentMethod === "card" || paymentMethod === "wallet"
                  ? locale === "ar"
                    ? "المتابعة إلى الدفع الآمن"
                    : "Proceed to Secure Payment"
                  : t("placeOrder")}
              </span>
              <ArrowIcon className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
              {t("agreeTermsPrefix")}
              <Link
                href="/privacy-policy"
                className="font-medium text-[var(--brand-primary)] underline underline-offset-2 transition-colors hover:text-[var(--brand-primary-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                {t("agreeTermsPrivacyLink")}
              </Link>
              {t("agreeTermsConnector")}
              <Link
                href="/delivery-shipping-policy"
                className="font-medium text-[var(--brand-primary)] underline underline-offset-2 transition-colors hover:text-[var(--brand-primary-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                {t("agreeTermsDeliveryLink")}
              </Link>
              {t("agreeTermsSuffix")}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
