"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import {
  RiArrowDownSLine,
  RiCloseLine,
  RiFilter3Line,
  RiSearchLine,
  RiShoppingBag3Line,
} from "react-icons/ri";

import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui/AnimatedReveal";

interface ProductGridProps {
  products: Product[];
  initialCategory?: string | null;
}

const RETURN_POSITION_KEY = "lota-products-return-position";

interface ReturnPosition {
  url: string;
  scrollY: number;
  category: string;
  search: string;
  sort: string;
  savedAt: number;
}

function getCategoryLabel(product: Product, isRtl: boolean): string {
  const category = isRtl ? product.categoryAr : product.category;

  return typeof category === "string" ? category.trim() : "";
}

function normalizeCategory(value: string | null | undefined): string {
  return typeof value === "string" && value.trim() ? value.trim() : "all";
}

export function ProductGrid({
  products,
  initialCategory = "all",
}: ProductGridProps) {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [selectedCategory, setSelectedCategory] = useState(() =>
    normalizeCategory(initialCategory)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [restoreScrollY, setRestoreScrollY] = useState<number | null>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(RETURN_POSITION_KEY);
      if (!stored) return;

      const position = JSON.parse(stored) as ReturnPosition;
      if (
        !position ||
        position.url !== window.location.pathname + window.location.search ||
        !Number.isFinite(position.scrollY) ||
        position.scrollY < 0 ||
        !Number.isFinite(position.savedAt) ||
        Date.now() - position.savedAt > 30 * 60 * 1000 ||
        typeof position.category !== "string" ||
        typeof position.search !== "string" ||
        typeof position.sort !== "string"
      )
        return;

      const frame = requestAnimationFrame(() => {
        setSelectedCategory(position.category);
        setSearchQuery(position.search);
        setSortBy(position.sort);
        setRestoreScrollY(position.scrollY);
        try {
          sessionStorage.removeItem(RETURN_POSITION_KEY);
        } catch {
          // The scroll position is already restored for this visit.
        }
      });

      return () => cancelAnimationFrame(frame);
    } catch {
      // Storage may be disabled; browser history can still restore scroll.
    }
  }, []);

  useEffect(() => {
    if (restoreScrollY === null) return;

    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: restoreScrollY, behavior: "instant" });
    });

    return () => cancelAnimationFrame(frame);
  }, [restoreScrollY]);

  const rememberPosition = () => {
    try {
      sessionStorage.setItem(
        RETURN_POSITION_KEY,
        JSON.stringify({
          url: window.location.pathname + window.location.search,
          scrollY: window.scrollY,
          category: selectedCategory,
          search: searchQuery,
          sort: sortBy,
          savedAt: Date.now(),
        } satisfies ReturnPosition)
      );
    } catch {
      // Storage may be disabled; browser history can still restore scroll.
    }
  };

  // The imported catalog can contain products with no category. Exclude those
  // values so no blank option or category pill can reach the storefront.
  const categories = useMemo(() => {
    const set = new Set<string>();

    products.forEach((p) => {
      const category = getCategoryLabel(p, isRtl);

      if (category) {
        set.add(category);
      }
    });

    return Array.from(set);
  }, [products, isRtl]);

  const activeCategory =
    selectedCategory === "all" || categories.includes(selectedCategory)
      ? selectedCategory
      : "all";

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        const category = getCategoryLabel(p, isRtl);

        if (activeCategory !== "all" && category !== activeCategory) {
          return false;
        }


        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = (isRtl ? p.titleAr : p.title).toLowerCase().includes(q);
          const matchDesc = (isRtl ? p.descriptionAr : p.description).toLowerCase().includes(q);
          const matchCategory = category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchCategory) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "newest") return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return 0;
      });
  }, [products, activeCategory, searchQuery, sortBy, isRtl]);

  const clearAllFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Search, Filter & Sort Controls Bar */}
      <FadeIn
        duration={0.4}
        className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
      >
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRtl ? "ابحث عن أدوات منزلية، أجهزة، ديكور..." : tc("search")}
            className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--brand-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-hidden transition-all shadow-2xs"
          />
          <RiSearchLine className="absolute start-3.5 top-3 w-4 h-4 text-[var(--brand-secondary)]" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute end-3 top-3 text-[var(--text-muted)] hover:text-[var(--brand-primary)] cursor-pointer"
            >
              <RiCloseLine className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category & Sort Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <RiFilter3Line className="w-4 h-4 text-[var(--brand-secondary)] shrink-0" />
            <div className="relative">
              <select
                value={activeCategory}
                onChange={(e) => setSelectedCategory(normalizeCategory(e.target.value))}
                className="appearance-none ps-3 pe-8 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:outline-hidden cursor-pointer shadow-2xs"
              >
                <option value="all">{t("allCategories")}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <RiArrowDownSLine
                aria-hidden="true"
                className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-secondary)]"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)] hidden sm:inline">
              {t("sortBy")}:
            </span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none ps-3 pe-8 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--brand-primary)] focus:border-[var(--brand-primary)] focus:outline-hidden cursor-pointer shadow-2xs"
              >
                <option value="featured">{t("sortFeatured")}</option>
                <option value="price-low">{t("sortPriceLow")}</option>
                <option value="price-high">{t("sortPriceHigh")}</option>
                <option value="newest">{t("sortNewest")}</option>
              </select>
              <RiArrowDownSLine
                aria-hidden="true"
                className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-secondary)]"
              />
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Category Pills Bar */}
      <FadeIn delay={0.1} duration={0.4} className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 text-xs font-bold rounded-full transition-all duration-200 shrink-0 cursor-pointer ${
            activeCategory === "all"
              ? "bg-[var(--brand-primary)] text-white shadow-xs"
              : "bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--brand-primary)] hover:border-[var(--brand-secondary)] hover:bg-[var(--color-secondary-mint)]/30"
          }`}
        >
          {t("allCategories")}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all duration-200 shrink-0 cursor-pointer ${
              activeCategory === cat
                ? "bg-[var(--brand-primary)] text-white shadow-xs"
                : "bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--brand-primary)] hover:border-[var(--brand-secondary)] hover:bg-[var(--color-secondary-mint)]/30"
            }`}
          >
            {cat}
          </button>
        ))}
      </FadeIn>

      {/* Results Count & Product Grid */}
      {filteredProducts.length === 0 ? (
        <FadeIn className="text-center py-16 sm:py-20 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-8 space-y-4 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-secondary-mint)] text-[var(--brand-primary)]">
            <RiShoppingBag3Line className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-[var(--brand-primary)]">
              {isRtl ? "لم يتم العثور على منتجات في لؤطة هوم" : "No homeware products found"}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              {t("noProductsFound")}
            </p>
          </div>
          <button
            onClick={clearAllFilters}
            className="rounded-xl px-6 py-2.5 bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-[var(--brand-primary-dark)] transition-all cursor-pointer shadow-xs active:scale-95"
          >
            {t("clearFilters")}
          </button>
        </FadeIn>
      ) : (
        <StaggerContainer
          key={`${activeCategory}-${searchQuery}-${sortBy}`}
          stagger={0.06}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          {filteredProducts.map((product, idx) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} priority={idx < 6} onOpen={rememberPosition} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}
