"use client";

import React from "react";

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  max?: number;
  min?: number;
  className?: string;
}

export function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  max = 10,
  min = 1,
  className = "",
}: QuantitySelectorProps) {
  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 shadow-2xs ${className}`}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--bg-card)] hover:shadow-2xs disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer text-base font-bold select-none active:scale-95"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-10 text-center text-sm font-bold text-[var(--brand-primary)] select-none font-sans">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={quantity >= max}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--bg-card)] hover:shadow-2xs disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer text-base font-bold select-none active:scale-95"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
