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
        return <RiHome5Line className="w-4 h-4 text-[var(--accent-gold)]" />;
      case "Work":
        return <RiBriefcaseLine className="w-4 h-4 text-[var(--accent-gold)]" />;
      default:
        return <RiMapPinLine className="w-4 h-4 text-[var(--accent-gold)]" />;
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
      className={`relative p-5 border transition-all cursor-pointer bg-[var(--bg-card)] flex flex-col justify-between ${
        isSelected
          ? "border-[var(--border-strong)] ring-1 ring-[var(--border-strong)] bg-[var(--bg-primary)] shadow-sm"
          : "border-[var(--accent-sand)] hover:border-[var(--accent-gold-deep)]"
      }`}
    >
      <div>
        {/* Header with Label and Selection Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {getLabelIcon()}
            <span className="font-serif text-xs uppercase tracking-wider font-bold text-[var(--text-primary)]">
              {getLabelText()}
            </span>
          </div>

          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
              isSelected
                ? "bg-[var(--bg-dark)] border-[var(--border-strong)] text-[var(--text-light)]"
                : "border-[var(--accent-sand)] bg-[var(--bg-card)]"
            }`}
          >
            {isSelected && <RiCheckLine className="w-3.5 h-3.5" />}
          </div>
        </div>

        {/* Address Body */}
        <div className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed">
          <p className="font-semibold text-sm text-[var(--text-primary)]">{address.fullName}</p>
          <p className="text-[var(--text-muted)]" dir="ltr">{address.phone}</p>
          <p>
            {address.street}
            {address.building ? `، مبنى ${address.building}` : ""}
            {address.floorApartment ? `، شقة ${address.floorApartment}` : ""}
          </p>
          <p className="font-medium text-[var(--text-primary)]">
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
      <div className="mt-4 pt-3 border-t border-[var(--accent-sand)]/60 flex items-center justify-between text-xs">
        <span
          className={`text-[10px] uppercase tracking-wider font-semibold ${
            isSelected ? "text-[var(--accent-gold)]" : "text-transparent"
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
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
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
              className="text-[var(--text-muted)] hover:text-red-300 p-1"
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
