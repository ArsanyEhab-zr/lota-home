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
      className={`inline-flex items-center border border-[var(--border-strong)]/20 bg-[var(--bg-card)] ${className}`}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        className="w-9 h-10 flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer text-base font-medium"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-10 text-center text-sm font-medium text-[var(--text-primary)] select-none">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={quantity >= max}
        className="w-9 h-10 flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer text-base font-medium"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
