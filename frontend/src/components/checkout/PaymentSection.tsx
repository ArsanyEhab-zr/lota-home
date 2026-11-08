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
      <div className="space-y-5" aria-busy="true">
        <h3 className="flex items-center gap-2 font-serif text-base font-bold text-[var(--text-primary)] sm:text-lg">
          <RiBankCardLine className="h-5 w-5 text-[var(--accent-gold)]" />
          <span>{t("paymentMethod")}</span>
        </h3>
        <div className="space-y-3" role="status">
          <p className="text-xs text-[var(--text-muted)]">{t("loadingPaymentMethods")}</p>
          <div className="h-24 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-primary)]" />
          <div className="h-24 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-primary)]" />
          <div className="h-24 animate-pulse border border-[var(--accent-sand)] bg-[var(--bg-primary)]" />
        </div>
      </div>
    );
  }

  const hasAvailableMethod = methods.some(isAvailableForCheckout);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-[var(--accent-sand)] pb-3">
        <h3 className="flex items-center gap-2 font-serif text-base font-bold text-[var(--text-primary)] sm:text-lg">
          <RiBankCardLine className="h-5 w-5 text-[var(--accent-gold)]" />
          <span>{t("paymentMethod")}</span>
        </h3>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-gold)]">
          <RiShieldCheckLine className="h-4 w-4" />
          <span>{isAr ? "دفع آمن 100%" : "100% Secure"}</span>
        </span>
      </div>

      {!hasAvailableMethod && (
        <p
          className="border border-[var(--accent-sand)] bg-[var(--bg-primary)] p-4 text-xs text-[var(--text-secondary)]"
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
              className={`w-full border p-4 text-start transition-all sm:p-5 ${
                isSelected
                  ? "border-[var(--accent-gold)] bg-[var(--bg-primary)] shadow-sm ring-1 ring-[var(--accent-gold)]"
                  : "border-[var(--accent-sand)] bg-[var(--bg-primary)] hover:border-[var(--accent-gold)]/60"
              } ${
                isAvailable
                  ? "cursor-pointer"
                  : "cursor-not-allowed opacity-60 grayscale disabled:cursor-not-allowed"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center border transition-colors ${
                      isSelected
                        ? "border-[var(--accent-gold)] bg-[var(--bg-dark)] text-[var(--accent-gold)]"
                        : "border-[var(--accent-sand)] bg-[var(--bg-card)] text-[var(--text-muted)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif text-sm font-bold text-[var(--text-primary)]">
                        {method.name}
                      </h4>
                      {!isAvailable && (
                        <span className="inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-card)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                          <RiLockLine className="h-3 w-3" />
                          {t("paymentOptionUnavailable")}
                        </span>
                      )}
                      {method.id === "card" && isAvailable && (
                        <span className="inline-flex items-center rounded border border-[var(--accent-sand)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          Visa • Mastercard • Meeza
                        </span>
                      )}
                      {method.id === "wallet" && isAvailable && (
                        <span className="inline-flex items-center rounded border border-[var(--accent-sand)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          {isAr ? "فودافون كاش • إنستاباي • محافظ" : "Vodafone Cash • InstaPay"}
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
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? "border-[var(--accent-gold)] bg-[var(--accent-gold)] text-[var(--bg-dark)]"
                      : "border-[var(--accent-sand)] bg-[var(--bg-card)] text-transparent"
                  }`}
                >
                  {isSelected ? (
                    <RiCheckLine className="h-3.5 w-3.5 font-bold" />
                  ) : (
                    <span className="h-2 w-2 rounded-full" />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
