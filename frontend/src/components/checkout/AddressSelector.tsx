"use client";

import React, { useState } from "react";
import { Address, AddressInput } from "@/types";
import { useTranslations } from "next-intl";
import { AddressCard } from "./AddressCard";
import { AddressFormModal } from "./AddressFormModal";
import { RiAddLine, RiLoader4Line, RiMapPinLine } from "react-icons/ri";

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddress: Address | null;
  onSelectAddress: (address: Address) => void;
  onSaveAddress: (address: AddressInput) => Promise<void>;
  onDeleteAddress?: (addressId: string) => Promise<void>;
  defaultPhone?: string;
  defaultFullName?: string;
  isPhoneReady?: boolean;
  isLoading?: boolean;
  isSaving?: boolean;
  isDeleting?: boolean;
}

export function AddressSelector({
  addresses,
  selectedAddress,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
  defaultPhone,
  defaultFullName,
  isPhoneReady = false,
  isLoading = false,
  isSaving = false,
  isDeleting = false,
}: AddressSelectorProps) {
  const t = useTranslations("checkout");
  const tc = useTranslations("common");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | undefined>(undefined);

  const handleOpenAdd = () => {
    setEditingAddress(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setEditingAddress(addr);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
          <RiMapPinLine className="w-5 h-5 text-[var(--accent-gold)]" />
          <span>{t("deliveryAddress")}</span>
        </h3>

        <button
          type="button"
          onClick={handleOpenAdd}
          disabled={!isPhoneReady || isSaving}
          className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-semibold text-[var(--accent-gold)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RiAddLine className="w-4 h-4" />
          <span>{t("addNewAddress")}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex min-h-[140px] items-center justify-center gap-2 border border-dashed border-[var(--accent-sand)] bg-[var(--bg-card)] text-xs text-[var(--text-secondary)]">
          <RiLoader4Line className="h-4 w-4 animate-spin text-[var(--accent-gold)]" />
          <span>{tc("loading")}</span>
        </div>
      ) : !isPhoneReady ? (
        <div className="p-6 bg-[var(--bg-card)] border border-dashed border-[var(--accent-sand)] text-center">
          <p className="text-xs text-[var(--text-secondary)]">{t("errors.phoneRequired")}</p>
        </div>
      ) : addresses.length === 0 ? (
        <div className="p-6 bg-[var(--bg-card)] border border-dashed border-[var(--accent-sand)] text-center space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">{t("noSavedAddresses")}</p>
          <button
            type="button"
            onClick={handleOpenAdd}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-wider font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiAddLine className="w-4 h-4" />
            <span>{t("addNewAddress")}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              isSelected={selectedAddress?.id === addr.id}
              onSelect={() => onSelectAddress(addr)}
              onEdit={() => handleOpenEdit(addr)}
              onDelete={onDeleteAddress && !isDeleting ? () => void onDeleteAddress(addr.id) : undefined}
            />
          ))}

          {/* Quick Add Card */}
          <button
            type="button"
            onClick={handleOpenAdd}
            disabled={isSaving}
            className="p-6 border border-dashed border-[var(--accent-gold-deep)] hover:border-[var(--border-strong)] bg-[var(--bg-primary)] hover:bg-[var(--bg-card)] transition-all flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[140px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--accent-sand)] flex items-center justify-center text-[var(--accent-gold)]">
              <RiAddLine className="w-5 h-5" />
            </div>
            <span className="text-xs font-serif uppercase tracking-wider font-semibold">
              {t("addNewAddress")}
            </span>
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <AddressFormModal
          isOpen
          onClose={() => setIsModalOpen(false)}
          onSave={onSaveAddress}
          initialAddress={editingAddress}
          defaultPhone={defaultPhone}
          defaultFullName={defaultFullName}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}
