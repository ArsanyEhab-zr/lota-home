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
} from "react-icons/ri";

import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui/AnimatedReveal";

interface ProductGridProps {
  products: Product[];
  initialCategory?: string | null;
  initialCollection?: string;
}

const RETURN_POSITION_KEY = "gazelle-products-return-position";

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
  initialCollection,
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
      if (!position ||
          position.url !== window.location.pathname + window.location.search ||
          !Number.isFinite(position.scrollY) || position.scrollY < 0 ||
          !Number.isFinite(position.savedAt) || Date.now() - position.savedAt > 30 * 60 * 1000 ||
          typeof position.category !== "string" || typeof position.search !== "string" ||
          typeof position.sort !== "string") return;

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
      sessionStorage.setItem(RETURN_POSITION_KEY, JSON.stringify({
        url: window.location.pathname + window.location.search,
        scrollY: window.scrollY,
        category: selectedCategory,
        search: searchQuery,
        sort: sortBy,
        savedAt: Date.now(),
      } satisfies ReturnPosition));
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

        // Collection filter if set
        if (initialCollection && p.collectionSlug !== initialCollection) {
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
  }, [products, activeCategory, initialCollection, searchQuery, sortBy, isRtl]);

  const clearAllFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div className="space-y-8">
      {/* Search, Filter & Sort Controls Bar */}
      <FadeIn duration={0.5} className="p-4 sm:p-6 bg-[var(--bg-card)] border border-[var(--accent-sand)] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tc("search")}
            className="w-full ps-10 pe-4 py-2.5 bg-[var(--bg-primary)] border border-[var(--accent-sand)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden transition-colors"
          />
          <RiSearchLine className="absolute start-3 top-3 w-4 h-4 text-[var(--text-muted)]" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute end-3 top-3 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <RiCloseLine className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category & Sort Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <RiFilter3Line className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
            <div className="relative">
              <select
                value={activeCategory}
                onChange={(e) => setSelectedCategory(normalizeCategory(e.target.value))}
                className="appearance-none ps-3 pe-9 py-2.5 bg-[var(--bg-primary)] border border-[var(--accent-sand)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden cursor-pointer"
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
                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)] hidden sm:inline">{t("sortBy")}:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none ps-3 pe-9 py-2.5 bg-[var(--bg-primary)] border border-[var(--accent-sand)] text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-hidden cursor-pointer font-medium"
              >
                <option value="featured">{t("sortFeatured")}</option>
                <option value="price-low">{t("sortPriceLow")}</option>
                <option value="price-high">{t("sortPriceHigh")}</option>
                <option value="newest">{t("sortNewest")}</option>
              </select>
              <RiArrowDownSLine
                aria-hidden="true"
                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Category Pills Bar */}
      <FadeIn delay={0.1} duration={0.5} className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold transition-all duration-300 shrink-0 cursor-pointer ${
            activeCategory === "all"
              ? "bg-[var(--bg-dark)] text-[var(--text-light)] shadow-sm"
              : "bg-[var(--bg-card)] border border-[var(--accent-sand)] text-[var(--text-primary)] hover:border-[var(--accent-gold-deep)]"
          }`}
        >
          {t("allCategories")}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold transition-all duration-300 shrink-0 cursor-pointer ${
              activeCategory === cat
                ? "bg-[var(--bg-dark)] text-[var(--text-light)] shadow-sm"
                : "bg-[var(--bg-card)] border border-[var(--accent-sand)] text-[var(--text-primary)] hover:border-[var(--accent-gold-deep)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </FadeIn>

      {/* Results Count & Product Grid */}
      {filteredProducts.length === 0 ? (
        <FadeIn className="text-center py-20 bg-[var(--bg-card)] border border-[var(--accent-sand)] p-8 space-y-4">
          <p className="text-base text-[var(--text-secondary)] font-serif">{t("noProductsFound")}</p>
          <button
            onClick={clearAllFilters}
            className="px-6 py-3 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors cursor-pointer"
          >
            {t("clearFilters")}
          </button>
        </FadeIn>
      ) : (
        <StaggerContainer
          key={`${activeCategory}-${searchQuery}-${sortBy}`}
          stagger={0.08}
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
