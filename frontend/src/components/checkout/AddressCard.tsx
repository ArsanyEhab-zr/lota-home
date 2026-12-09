"use client";

import React from "react";
import { Address } from "@/types";
import { useTranslations } from "next-intl";
import {
  RiHome5Line,
  RiBriefcaseLine,
  RiMapPinLine,
  RiCheckLine,
  RiDeleteBin6Line,
  RiEditLine,
} from "react-icons/ri";

interface AddressCardProps {
  address: Address;
  isSelected: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function AddressCard({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: AddressCardProps) {
  const t = useTranslations("addresses");
  const tc = useTranslations("common");

  const getLabelIcon = () => {
    switch (address.label) {
      case "Home":
        return <RiHome5Line className="w-4 h-4 text-[var(--brand-primary)]" />;
      case "Work":
        return <RiBriefcaseLine className="w-4 h-4 text-[var(--brand-primary)]" />;
      default:
        return <RiMapPinLine className="w-4 h-4 text-[var(--brand-primary)]" />;
    }
  };

  const getLabelText = () => {
    switch (address.label) {
      case "Home":
        return t("labelHome");
      case "Work":
        return t("labelWork");
      default:
        return t("labelOther");
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`relative p-5 rounded-2xl border transition-all cursor-pointer bg-[var(--bg-card)] flex flex-col justify-between shadow-2xs ${
        isSelected
          ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/25 bg-[var(--color-primary-subtle)]/40 shadow-xs"
          : "border-[var(--border-subtle)] hover:border-[var(--brand-secondary)] hover:bg-[var(--bg-secondary)]/50"
      }`}
    >
      <div>
        {/* Header with Label and Selection Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {getLabelIcon()}
            <span className="font-sans text-xs uppercase tracking-wider font-bold text-[var(--brand-primary)]">
              {getLabelText()}
            </span>
          </div>

          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
              isSelected
                ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white shadow-2xs"
                : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
            }`}
          >
            {isSelected && <RiCheckLine className="w-3.5 h-3.5" />}
          </div>
        </div>

        {/* Address Body */}
        <div className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed">
          <p className="font-bold text-sm text-[var(--brand-primary)] font-sans">{address.fullName}</p>
          <p className="text-[var(--text-muted)] font-medium" dir="ltr">{address.phone}</p>
          <p>
            {address.street}
            {address.building ? `، مبنى ${address.building}` : ""}
            {address.floorApartment ? `، شقة ${address.floorApartment}` : ""}
          </p>
          <p className="font-semibold text-[var(--brand-primary)]">
            {address.area ? `${address.area}، ` : ""}
            {address.city}
          </p>
          {address.details && (
            <p className="text-[11px] text-[var(--text-muted)] italic pt-1">
              {address.details}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]/70 flex items-center justify-between text-xs">
        <span
          className={`text-[10px] uppercase tracking-wider font-bold ${
            isSelected ? "text-[var(--brand-primary)]" : "text-transparent"
          }`}
        >
          {isSelected ? t("selected") : ""}
        </span>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="text-[var(--text-muted)] hover:text-[var(--brand-primary)] p-1 transition-colors cursor-pointer"
              title={tc("edit")}
            >
              <RiEditLine className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(t("deleteConfirm"))) {
                  onDelete();
                }
              }}
              className="text-[var(--text-muted)] hover:text-red-500 p-1 transition-colors cursor-pointer"
              title={tc("delete")}
            >
              <RiDeleteBin6Line className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
