"use client";

import { PaymentMethod, PaymentMethodSetting, paymentMethodIds } from "@/types";
import { useSiteSettings } from "@/hooks/useApi";
import { useLocale, useTranslations } from "next-intl";
import {
  RiBankCardLine,
  RiCheckLine,
  RiLockLine,
  RiMoneyDollarCircleLine,
  RiSmartphoneLine,
  RiShieldCheckLine,
} from "react-icons/ri";

const iconsByMethod = {
  card: RiBankCardLine,
  cod: RiMoneyDollarCircleLine,
  wallet: RiSmartphoneLine,
};

function fallbackMethod(
  id: PaymentMethod,
  t: ReturnType<typeof useTranslations>
): PaymentMethodSetting {
  const nameKey =
    id === "card" ? "paymentCard" : id === "cod" ? "paymentCod" : "paymentWallet";

  return {
    id,
    enabled: true,
    availableForCheckout: true,
    name: t(nameKey),
    nameAr: "",
    nameEn: "",
    description: "",
    descriptionAr: "",
    descriptionEn: "",
  };
}

function isAvailableForCheckout(method: PaymentMethodSetting): boolean {
  return Boolean(method.availableForCheckout ?? method.enabled);
}

interface PaymentSectionProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export function PaymentSection({ value, onChange }: PaymentSectionProps) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { data: settingsResponse, isLoading } = useSiteSettings();
  const configuredMethods = settingsResponse?.data.paymentMethods ?? [];
  const configuredMethodsById = new Map(
    configuredMethods.map((method) => [method.id, method] as const)
  );
  const methods = paymentMethodIds.map(
    (id) => configuredMethodsById.get(id) ?? fallbackMethod(id, t)
  );

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <h3 className="flex items-center gap-2 font-sans text-base font-bold text-[var(--brand-primary)] sm:text-lg">
          <RiBankCardLine className="h-5 w-5 text-[var(--brand-secondary)]" />
          <span>{t("paymentMethod")}</span>
        </h3>
        <div className="space-y-3" role="status">
          <p className="text-xs text-[var(--text-muted)]">{t("loadingPaymentMethods")}</p>
          <div className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]" />
          <div className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]" />
        </div>
      </div>
    );
  }

  const hasAvailableMethod = methods.some(isAvailableForCheckout);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
        <h3 className="flex items-center gap-2 font-sans text-base font-bold text-[var(--brand-primary)] sm:text-lg">
          <RiBankCardLine className="h-5 w-5 text-[var(--brand-secondary)]" />
          <span>{t("paymentMethod")}</span>
        </h3>
        <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--brand-secondary)] bg-[var(--color-secondary-mint)] px-2.5 py-0.5 rounded-full border border-[var(--brand-secondary)]/20">
          <RiShieldCheckLine className="h-3.5 w-3.5" />
          <span>{isAr ? "دفع آمن 100%" : "100% Secure"}</span>
        </span>
      </div>

      {!hasAvailableMethod && (
        <p
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-secondary)]"
          role="status"
        >
          {t("paymentMethodsUnavailable")}
        </p>
      )}

      <div className="space-y-3" aria-label={t("paymentMethod")}>
        {methods.map((method) => {
          const Icon = iconsByMethod[method.id];
          const isAvailable = isAvailableForCheckout(method);
          const isSelected = isAvailable && method.id === value;

          return (
            <button
              key={method.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onChange(method.id)}
              aria-pressed={isSelected}
              className={`w-full rounded-2xl border p-4 text-start transition-all sm:p-5 shadow-2xs ${
                isSelected
                  ? "border-[var(--brand-primary)] bg-[var(--color-primary-subtle)]/40 shadow-xs ring-1 ring-[var(--brand-primary)]/30"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--brand-secondary)] hover:bg-[var(--bg-secondary)]/50"
              } ${
                isAvailable
                  ? "cursor-pointer"
                  : "cursor-not-allowed opacity-60 grayscale disabled:cursor-not-allowed"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isSelected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-2xs"
                        : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--brand-secondary)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-sans text-sm font-bold text-[var(--brand-primary)]">
                        {method.name}
                      </h4>
                      {!isAvailable && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                          <RiLockLine className="h-3 w-3" />
                          {t("paymentOptionUnavailable")}
                        </span>
                      )}
                      {method.id === "card" && isAvailable && (
                        <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          Visa • Mastercard • Meeza
                        </span>
                      )}
                      {method.id === "wallet" && isAvailable && (
                        <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          {isAr ? "فودافون كاش • إنستاباي • محافظ ذكية" : "Vodafone Cash • InstaPay"}
                        </span>
                      )}
                    </div>
                    <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                      {isAvailable
                        ? method.description
                        : t("paymentOptionUnavailableDescription")}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                    isSelected
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-2xs"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-transparent"
                  }`}
                >
                  {isSelected && <RiCheckLine className="h-3.5 w-3.5 font-bold" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
