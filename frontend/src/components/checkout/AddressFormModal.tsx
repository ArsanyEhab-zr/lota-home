"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Address, AddressInput, DeliveryCity } from "@/types";
import { useLocale, useTranslations } from "next-intl";
import { RiCloseLine, RiHome5Line, RiBriefcaseLine, RiMapPinLine, RiSaveLine } from "react-icons/ri";
import { ApiError, isApiConnectionError } from "@/lib/apiClient";
import { useSiteSettings } from "@/hooks/useApi";

interface AddressFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: AddressInput) => Promise<void>;
  initialAddress?: Partial<Address>;
  defaultPhone?: string;
  defaultFullName?: string;
  isSaving?: boolean;
}

const ADDRESS_FIELDS = new Set([
  "fullName",
  "phone",
  "city",
  "area",
  "street",
  "building",
  "floorApartment",
]);

const DEFAULT_DELIVERY_CITIES = [
  { value: "Cairo", nameAr: "القاهرة", nameEn: "Cairo" },
  { value: "Giza", nameAr: "الجيزة", nameEn: "Giza" },
  { value: "Alexandria", nameAr: "الإسكندرية", nameEn: "Alexandria" },
  { value: "Mansoura", nameAr: "المنصورة", nameEn: "Mansoura" },
  { value: "Tanta", nameAr: "طنطا", nameEn: "Tanta" },
  { value: "Sharqia", nameAr: "الشرقية", nameEn: "Sharqia" },
  { value: "Other", nameAr: "محافظة أخرى", nameEn: "Other Governorate" },
] as const;

function fallbackDeliveryCities(locale: string): DeliveryCity[] {
  return DEFAULT_DELIVERY_CITIES.map((city) => ({
    ...city,
    label: locale === "ar" ? city.nameAr : city.nameEn,
    deliveryFee: 100,
  }));
}

function getValidationErrors(error: unknown, fallbackMessage: string): Record<string, string> {
  if (!(error instanceof ApiError) || error.status !== 422) return {};

  const payload = error.payload;
  if (!payload || typeof payload !== "object") return {};

  const validationErrors = (payload as { errors?: unknown }).errors;
  if (!validationErrors || typeof validationErrors !== "object") return {};

  return Object.entries(validationErrors as Record<string, unknown>).reduce<Record<string, string>>(
    (errors, [key]) => {
      const field = key === "phone" ? "phone" : key.replace(/^address\./, "");
      if (!ADDRESS_FIELDS.has(field)) return errors;

      errors[field] = fallbackMessage;
      return errors;
    },
    {}
  );
}

export function AddressFormModal({
  isOpen,
  onClose,
  onSave,
  initialAddress,
  defaultPhone = "",
  defaultFullName = "",
  isSaving = false,
}: AddressFormModalProps) {
  const t = useTranslations("addresses");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { data: siteSettingsResponse } = useSiteSettings();

  const [formData, setFormData] = useState<AddressInput>({
    id: initialAddress?.id,
    label: initialAddress?.label || "Home",
    fullName: initialAddress?.fullName || defaultFullName,
    phone: initialAddress?.phone || defaultPhone,
    country: initialAddress?.country || "Egypt",
    city: initialAddress?.city || "Cairo",
    area: initialAddress?.area || "",
    street: initialAddress?.street || "",
    building: initialAddress?.building || "",
    floorApartment: initialAddress?.floorApartment || "",
    details: initialAddress?.details || "",
    isDefault: initialAddress?.isDefault || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submissionError, setSubmissionError] = useState("");

  const deliveryCities = Array.isArray(siteSettingsResponse?.data.deliveryCities)
    ? siteSettingsResponse.data.deliveryCities
    : fallbackDeliveryCities(locale);
  const isSelectedCityAvailable = deliveryCities.some(
    (city) => city.value === formData.city
  );

  // The modal only opens in response to a client interaction. The DOM guard
  // also makes the portal safe if this component is ever rendered on the server.
  if (!isOpen || typeof document === "undefined") return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = t("fieldRequired");
    if (!formData.phone?.trim() || formData.phone.trim().length < 8)
      newErrors.phone = t("fieldRequired");
    if (!formData.city.trim() || !isSelectedCityAvailable) {
      newErrors.city = t("fieldRequired");
    }
    if (!formData.area.trim()) newErrors.area = t("fieldRequired");
    if (!formData.street.trim()) newErrors.street = t("fieldRequired");
    if (!formData.building.trim()) newErrors.building = t("fieldRequired");
    if (!formData.floorApartment.trim()) newErrors.floorApartment = t("fieldRequired");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Portal events still follow the React component tree. Do not let this
    // submission invoke CheckoutForm's submit handler as well.
    e.stopPropagation();

    if (!validate()) return;

    setSubmissionError("");

    try {
      await onSave({
        ...formData,
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        country: formData.country.trim(),
        city: formData.city.trim(),
        area: formData.area.trim(),
        street: formData.street.trim(),
        building: formData.building.trim(),
        floorApartment: formData.floorApartment.trim(),
        details: formData.details?.trim() || undefined,
      });
      onClose();
    } catch (error) {
      // API connection failures are announced once by QueryProvider.
      if (isApiConnectionError(error)) return;

      const validationErrors = getValidationErrors(error, t("fieldRequired"));
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setSubmissionError(t("saveFailed"));
    }
  };

  const labels = [
    { key: "Home", label: t("labelHome"), icon: RiHome5Line },
    { key: "Work", label: t("labelWork"), icon: RiBriefcaseLine },
    { key: "Other", label: t("labelOther"), icon: RiMapPinLine },
  ];

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
          <h3 className="font-sans text-base font-bold text-[var(--brand-primary)]">
            {initialAddress?.id ? t("editAddress") : t("addAddress")}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--brand-primary)] rounded-full hover:bg-[var(--color-secondary-mint)]/40 transition-colors cursor-pointer"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {submissionError && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-600 dark:text-red-300">
              {submissionError}
            </p>
          )}
          {/* Label selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-2">
              {t("label")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {labels.map((item) => {
                const Icon = item.icon;
                const isSelected = formData.label === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFormData({ ...formData, label: item.key })}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-xs"
                        : "bg-[var(--bg-secondary)] text-[var(--brand-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-secondary)]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient Full Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("recipientName")} *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.fullName ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
                placeholder={locale === "ar" ? "الاسم الثلاثي" : "Full Name"}
              />
              {errors.fullName && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("recipientPhone")} *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.phone ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
                placeholder="01xxxxxxxxx"
              />
              {errors.phone && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.phone}</p>}
            </div>
          </div>

          {/* City / Governorate & Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("city")} *
              </label>
              <select
                required
                value={isSelectedCityAvailable ? formData.city : ""}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.city ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
              >
                {!isSelectedCityAvailable && (
                  <option value="" disabled>
                    {formData.city || t("fieldRequired")}
                  </option>
                )}
                {deliveryCities.map((city) => (
                  <option key={city.value} value={city.value}>
                    {city.label}
                  </option>
                ))}
              </select>
              {errors.city && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("area")} *
              </label>
              <input
                type="text"
                required
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.area ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
                placeholder={locale === "ar" ? "مثال: التجمع الخامس / المعادي" : "e.g. New Cairo / Zamalek"}
              />
              {errors.area && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.area}</p>}
            </div>
          </div>

          {/* Street Address */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
              {t("street")} *
            </label>
            <input
              type="text"
              required
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                errors.street ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
              }`}
              placeholder={locale === "ar" ? "اسم الشارع بالتفصيل" : "Street name and details"}
            />
            {errors.street && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.street}</p>}
          </div>

          {/* Building & Floor/Apartment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("building")} *
              </label>
              <input
                type="text"
                required
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.building ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
                placeholder={locale === "ar" ? "رقم العمارة" : "Building No."}
              />
              {errors.building && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.building}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                {t("floor")} *
              </label>
              <input
                type="text"
                required
                value={formData.floorApartment}
                onChange={(e) => setFormData({ ...formData, floorApartment: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all ${
                  errors.floorApartment ? "border-red-400 focus:border-red-500" : "border-[var(--border-subtle)]"
                }`}
                placeholder={locale === "ar" ? "الدور / رقم الشقة" : "Floor / Apt No."}
              />
              {errors.floorApartment && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.floorApartment}</p>}
            </div>
          </div>

          {/* Additional details */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
              {t("details")}
            </label>
            <input
              type="text"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)] focus:outline-hidden transition-all"
              placeholder={locale === "ar" ? "علامة مميزة (مثال: بجوار صيدلية...)" : "Landmark / special notes"}
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-[var(--color-secondary-mint)] text-[var(--brand-primary)] text-xs font-bold hover:bg-[var(--color-secondary-mint)]/70 transition-colors cursor-pointer"
            >
              {tc("cancel")}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-dark)] transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <RiSaveLine className="w-4 h-4" />
              <span>{isSaving ? tc("loading") : t("saveAddress")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
