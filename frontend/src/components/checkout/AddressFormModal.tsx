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
      <div className="relative w-full max-w-lg bg-[var(--bg-primary)] border border-[var(--accent-gold-deep)] shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--accent-sand)] bg-[var(--bg-card)]">
          <h3 className="font-serif text-lg font-bold text-[var(--text-primary)]">
            {initialAddress?.id ? t("editAddress") : t("addAddress")}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-primary)] hover:text-[var(--accent-gold)] rounded-full hover:bg-[var(--bg-secondary)]"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {submissionError && (
            <p role="alert" className="rounded-sm border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
              {submissionError}
            </p>
          )}
          {/* Label selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2">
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
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[var(--bg-dark)] text-[var(--text-light)] border-[var(--border-strong)]"
                        : "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--accent-sand)] hover:border-[var(--accent-gold-deep)]"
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("recipientName")} *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.fullName ? "border-red-500" : "border-[var(--accent-sand)]"
                }`}
                placeholder={locale === "ar" ? "الاسم الثلاثي" : "Full Name"}
              />
              {errors.fullName && <p className="mt-1 text-[11px] text-red-400">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("recipientPhone")} *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.phone ? "border-red-500" : "border-[var(--accent-sand)]"
                }`}
                placeholder="01xxxxxxxxx"
              />
              {errors.phone && <p className="mt-1 text-[11px] text-red-400">{errors.phone}</p>}
            </div>
          </div>

          {/* City / Governorate & Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("city")} *
              </label>
              <select
                required
                value={isSelectedCityAvailable ? formData.city : ""}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.city ? "border-red-500" : "border-[var(--accent-sand)]"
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
              {errors.city && <p className="mt-1 text-[11px] text-red-400">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("area")} *
              </label>
              <input
                type="text"
                required
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.area ? "border-red-500" : "border-[var(--accent-sand)]"
                }`}
                placeholder={locale === "ar" ? "مثال: التجمع الخامس / المعادي" : "e.g. New Cairo / Zamalek"}
              />
              {errors.area && <p className="mt-1 text-[11px] text-red-400">{errors.area}</p>}
            </div>
          </div>

          {/* Street Address */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
              {t("street")} *
            </label>
            <input
              type="text"
              required
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                errors.street ? "border-red-500" : "border-[var(--accent-sand)]"
              }`}
              placeholder={locale === "ar" ? "اسم الشارع بالتفصيل" : "Street name and details"}
            />
            {errors.street && <p className="mt-1 text-[11px] text-red-400">{errors.street}</p>}
          </div>

          {/* Building & Floor/Apartment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("building")} *
              </label>
              <input
                type="text"
                required
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.building ? "border-red-500" : "border-[var(--accent-sand)]"
                }`}
                placeholder={locale === "ar" ? "رقم العمارة" : "Building No."}
              />
              {errors.building && <p className="mt-1 text-[11px] text-red-400">{errors.building}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                {t("floor")} *
              </label>
              <input
                type="text"
                required
                value={formData.floorApartment}
                onChange={(e) => setFormData({ ...formData, floorApartment: e.target.value })}
                className={`w-full px-3.5 py-2.5 bg-[var(--bg-card)] border text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden ${
                  errors.floorApartment ? "border-red-500" : "border-[var(--accent-sand)]"
                }`}
                placeholder={locale === "ar" ? "الدور / رقم الشقة" : "Floor / Apt No."}
              />
              {errors.floorApartment && <p className="mt-1 text-[11px] text-red-400">{errors.floorApartment}</p>}
            </div>
          </div>

          {/* Additional details */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
              {t("details")}
            </label>
            <input
              type="text"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-card)] border border-[var(--accent-sand)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden"
              placeholder={locale === "ar" ? "علامة مميزة (مثال: بجوار صيدلية...)" : "Landmark / special notes"}
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[var(--accent-sand)]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 bg-transparent border border-[var(--border-strong)]/30 text-[var(--text-primary)] text-xs uppercase tracking-wider font-medium hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              {tc("cancel")}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-wider font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors shadow-md cursor-pointer"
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
