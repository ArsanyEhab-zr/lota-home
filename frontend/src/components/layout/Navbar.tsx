"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/context/CartContext";
import { useHomeContent, useSiteSettings } from "@/hooks/useApi";
import {
  contentDirection,
  contentObject,
  contentText,
  type NavigationContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { CartDrawer } from "./CartDrawer";
import { ThemeToggle } from "./ThemeToggle";
import {
  RiFileList3Line,
  RiMenu4Line,
  RiShoppingCart2Line,
  RiSparklingLine,
} from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";

function NavbarSkeleton() {
  return (
    <div className="flex items-center justify-between" aria-busy="true">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white/95 sm:h-11 sm:w-11">
        <Image
          src="/logo.png"
          alt="Lota Home"
          fill
          sizes="(max-width: 640px) 40px, 44px"
          className="object-contain"
          unoptimized
          priority
        />
      </div>
      <div className="hidden gap-3 lg:flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-8 w-20 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <div className="h-10 w-10 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
        <div className="h-10 w-24 animate-pulse rounded-full bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("nav");
  const { totalItemsCount, openDrawer } = useCart();
  const { data: homeData, isLoading: isHomeLoading } = useHomeContent();
  const { data: siteSettingsData, isLoading: isSettingsLoading } = useSiteSettings();
  const navigation = contentObject<NavigationContent>(homeData?.data.navigation);
  const settings = contentObject<SiteSettingsContent>(
    siteSettingsData?.data ?? homeData?.data.settings
  );

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navigationDirection = contentDirection(navigation) ?? (locale === "ar" ? "rtl" : "ltr");
  const isAr = (settings?.requestedLocale ?? locale) === "ar";

  // Brand Name
  const rawBrandName = contentText(settings?.brandName);
  const brandName = rawBrandName || (isAr ? "لؤطة هوم" : "Lota Home");

  const ordersLabel = contentText(navigation?.orders) || (isAr ? "طلباتي" : "Orders");

  // Modern Homeware Navigation Links
  const navLinks = [
    { href: "/", label: contentText(navigation?.home) || (isAr ? "الرئيسية" : "Home") },
    { href: "/products", label: isAr ? "جميع المنتجات" : "All Products" },
    { href: "/about", label: isAr ? "عن لؤطة هوم" : "About Us" },
    { href: "/contact", label: contentText(navigation?.contact) || (isAr ? "تواصل معنا" : "Contact") },
  ];

  const isLoading = isHomeLoading || isSettingsLoading;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? "glass-nav-scrolled border-b border-[var(--border-medium)] py-2.5 sm:py-3 shadow-xs"
            : "glass-nav border-b border-[var(--border-subtle)] py-3 sm:py-3.5"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <NavbarSkeleton />
          ) : (
            <div className="flex items-center justify-between gap-4">
              {/* Mobile Actions: Menu Trigger & Quick Orders */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="rounded-xl p-2 text-[var(--text-primary)] transition-all hover:bg-[var(--brand-mint)]/50 active:scale-95 cursor-pointer"
                  aria-label={t("menu")}
                >
                  <RiMenu4Line className="h-6 w-6" />
                </button>
                {ordersLabel && (
                  <Link
                    href="/orders"
                    className="rounded-xl p-2 text-[var(--text-primary)] transition-all hover:bg-[var(--brand-mint)]/50 hover:text-[var(--brand-primary)]"
                    title={ordersLabel}
                    aria-label={ordersLabel}
                  >
                    <RiFileList3Line className="h-5 w-5" />
                  </Link>
                )}
              </div>

              {/* Brand Logo & Store Name */}
              <Link
                href="/"
                className="group flex items-center gap-2.5 focus:outline-hidden sm:gap-3 transition-transform duration-200 active:scale-98"
              >
                <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-xl bg-white/95 dark:bg-[var(--bg-elevated)] p-1 shadow-xs ring-1 ring-[var(--border-subtle)] transition-all duration-300 group-hover:scale-105 group-hover:ring-[var(--brand-primary)]/40">
                  <Image
                    src="/logo.png"
                    unoptimized
                    alt={brandName}
                    fill
                    sizes="(max-width: 640px) 40px, 44px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span
                      dir={isAr ? "rtl" : "ltr"}
                      className="text-lg font-bold tracking-tight text-[var(--brand-primary)] dark:text-[var(--text-primary)] transition-colors group-hover:text-[var(--brand-primary-light)] sm:text-xl font-sans leading-tight"
                    >
                      {brandName}
                    </span>
                    <span className="hidden rounded-full bg-[var(--accent-peach-light)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--accent-peach-dark)] dark:text-[var(--accent-peach)] sm:inline-flex items-center gap-0.5 border border-[var(--accent-peach)]/25">
                      <RiSparklingLine className="h-2.5 w-2.5 text-[var(--accent-peach)]" />
                      {isAr ? "هوم" : "Home"}
                    </span>
                  </div>
                  <span className="hidden text-[10px] font-medium text-[var(--text-secondary)] tracking-normal sm:block">
                    {isAr ? "أدوات منزلية • أجهزة • هدايا" : "Homeware • Appliances • Gifts"}
                  </span>
                </div>
              </Link>

              {/* Desktop Navigation Links */}
              <nav dir={navigationDirection} className="hidden items-center gap-1 lg:flex xl:gap-2">
                {navLinks.map((link) => {
                  const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 ${
                        isActive
                          ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] dark:bg-[var(--brand-primary)]/20 dark:text-[var(--brand-primary-light)] font-bold shadow-2xs"
                          : "text-[var(--text-secondary)] hover:bg-[var(--brand-mint)]/40 hover:text-[var(--brand-primary)] dark:hover:bg-[var(--bg-elevated)] dark:hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="activeNavIndicator"
                          className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-[var(--brand-primary)] dark:bg-[var(--brand-primary-light)]"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Right Utility Actions */}
              <div className="flex items-center gap-2 sm:gap-2.5">
                {ordersLabel && (
                  <Link
                    href="/orders"
                    dir={navigationDirection}
                    className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-all hover:bg-[var(--brand-mint)]/40 hover:text-[var(--brand-primary)] md:inline-flex"
                  >
                    <RiFileList3Line className="h-4 w-4 text-[var(--brand-secondary)]" />
                    <span>{ordersLabel}</span>
                  </Link>
                )}

                <div className="hidden sm:block">
                  <LanguageSwitcher />
                </div>

                <ThemeToggle />

                {/* Friendly Homeware Shopping Cart Button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={openDrawer}
                  className="group relative flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-[var(--text-primary)] shadow-2xs transition-all duration-200 hover:border-[var(--brand-primary)]/50 hover:bg-[var(--brand-mint)]/30 hover:shadow-xs"
                  aria-label={t("cart")}
                >
                  <div className="relative">
                    <RiShoppingCart2Line className="h-5 w-5 text-[var(--brand-primary)] dark:text-[var(--brand-primary-light)] transition-transform duration-200 group-hover:scale-105" />
                    {totalItemsCount > 0 && (
                      <motion.span
                        key={totalItemsCount}
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-coral)] px-1 text-[10px] font-bold text-white shadow-xs sm:hidden"
                      >
                        {totalItemsCount}
                      </motion.span>
                    )}
                  </div>

                  <span className="hidden text-xs font-bold text-[var(--text-primary)] sm:inline">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={totalItemsCount}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.15 }}
                        className="inline-block"
                      >
                        {totalItemsCount} {totalItemsCount === 1 ? (isAr ? "منتج" : "item") : (isAr ? "منتجات" : "items")}
                      </motion.span>
                    </AnimatePresence>
                  </span>

                  {totalItemsCount > 0 && (
                    <span className="hidden h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-coral)] px-1.5 text-[11px] font-bold text-white shadow-2xs sm:flex">
                      {totalItemsCount}
                    </span>
                  )}
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <CartDrawer />
    </>
  );
}
