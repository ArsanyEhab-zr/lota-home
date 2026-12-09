import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 space-y-4 animate-pulse overflow-hidden shadow-xs">
      <div className="aspect-square w-full rounded-xl bg-[var(--bg-secondary)]" />
      <div className="space-y-2.5">
        <div className="h-3 rounded-full bg-[var(--bg-elevated)] w-1/3" />
        <div className="h-4 rounded-full bg-[var(--bg-elevated)] w-3/4" />
        <div className="h-4 rounded-full bg-[var(--bg-elevated)] w-1/2" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
