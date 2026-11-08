"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useProducts } from "@/hooks/useApi";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductGridSkeleton } from "@/components/ui/SkeletonLoader";
import { SectionHeader } from "@/components/ui/SectionHeader";

function ProductsPageLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}

function ProductsPageContent() {
  const t = useTranslations("products");
  const searchParams = useSearchParams();
  const collection = searchParams.get("collection") || undefined;
  const category = searchParams.get("category") || undefined;
  const { data, isLoading } = useProducts({ collection, category });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={t("sectionTag")}
          title={t("pageTitle")}
          subtitle={t("pageSubtitle")}
        />

        {isLoading ? (
          <ProductGridSkeleton count={6} />
        ) : data ? (
          <ProductGrid products={data.data} initialCollection={collection} />
        ) : null}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageLoading />}>
      <ProductsPageContent />
    </Suspense>
  );
}
