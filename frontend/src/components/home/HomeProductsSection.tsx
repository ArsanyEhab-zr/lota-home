"use client";

import React from "react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useProducts } from "@/hooks/useApi";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCard } from "@/components/products/ProductCard";
import { RiArrowRightLine, RiArrowLeftLine } from "react-icons/ri";
import { useLocale } from "next-intl";

import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui/AnimatedReveal";

export function HomeProductsSection() {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? RiArrowLeftLine : RiArrowRightLine;

  // Strict limit: 6 products max for homepage
  const { data, isLoading } = useProducts({ limit: 6 });
  const products = (data?.data || []).slice(0, 6);

  return (
    <section className="py-20 sm:py-28 bg-[var(--bg-primary)] border-b border-[var(--accent-sand)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={t("sectionTag")}
          title={t("sectionTitle")}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-square bg-[var(--bg-secondary)] rounded-2xl animate-pulse border border-[var(--border-subtle)]"
              />
            ))}
          </div>
        ) : (
          <StaggerContainer
            stagger={0.1}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {products.map((product, idx) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} priority={idx < 3} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {/* View All Products CTA */}
        <FadeIn delay={0.3} className="mt-14 text-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-dark)] transition-all duration-300 shadow-md hover:shadow-xl hover:scale-102 cursor-pointer"
          >
            <span>{tc("viewAllProducts")}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}
