import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--accent-sand)] p-4 space-y-4 animate-pulse">
      <div className="aspect-4/5 bg-[var(--bg-secondary)]" />
      <div className="space-y-2">
        <div className="h-3 bg-[var(--bg-elevated)] w-1/3" />
        <div className="h-4 bg-[var(--bg-elevated)] w-3/4" />
        <div className="h-4 bg-[var(--bg-elevated)] w-1/2" />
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
