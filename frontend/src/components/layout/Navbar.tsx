"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useCart } from "@/context/CartContext";
import { useHomeContent, useSiteSettings } from "@/hooks/useApi";
import {
  contentDirection,
  contentObject,
  contentText,
  getSafeHttpUrl,
  type NavigationContent,
  type SiteSettingsContent,
} from "@/lib/siteContent";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { CartDrawer } from "./CartDrawer";
import { ThemeToggle } from "./ThemeToggle";
import { RiFileList3Line, RiMenuLine, RiShoppingBag3Line } from "react-icons/ri";

function NavbarSkeleton() {
  return (
    <div className="flex items-center justify-between" aria-busy="true">
      <div className="h-9 w-32 animate-pulse bg-[var(--bg-elevated)]" />
      <div className="hidden gap-6 lg:flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-4 w-16 animate-pulse bg-[var(--bg-elevated)]" />
        ))}
      </div>
      <div className="h-10 w-12 animate-pulse bg-[var(--bg-elevated)]" />
    </div>
  );
}

import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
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

  const navigationDirection = contentDirection(navigation);
  const navLinks = [
    { href: "/", label: contentText(navigation?.home) },
    { href: "/collections", label: contentText(navigation?.collections) },
    { href: "/about", label: contentText(navigation?.about) },
    { href: "/contact", label: contentText(navigation?.contact) },
  ].filter((link): link is { href: string; label: string } => Boolean(link.label));
  const ordersLabel = contentText(navigation?.orders);
  const brandName = contentText(settings?.brandName);
  const logo = getSafeHttpUrl(settings?.logo);
  const isLoading = isHomeLoading || isSettingsLoading;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full py-3.5 sm:py-4 transition-[background-color,border-color,box-shadow] duration-300 ${
          isScrolled
            ? "glass-nav-scrolled border-b border-[var(--accent-sand)]/80"
            : "glass-nav border-b border-[var(--accent-sand)]/40"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <NavbarSkeleton />
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="-ml-2 p-2 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-gold)]"
                  aria-label={t("menu")}
                >
                  <RiMenuLine className="h-6 w-6" />
                </button>
                {ordersLabel && (
                  <Link
                    href="/orders"
                    className="p-2 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-gold)]"
                    title={ordersLabel}
                    aria-label={ordersLabel}
                  >
                    <RiFileList3Line className="h-5 w-5" />
                  </Link>
                )}
              </div>

              {(brandName || logo) && (
                <Link href="/" className="group flex items-center gap-2.5 focus:outline-hidden sm:gap-3">
                  {logo && (
                    <div className="relative h-8 w-8 transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9">
                      <Image src={logo} alt={brandName ?? ""} fill className="object-contain" priority />
                    </div>
                  )}
                  {brandName && (
                    <span
                      dir={settings?.requestedLocale === "ar" ? "rtl" : "ltr"}
                      className="font-serif text-xl font-bold uppercase tracking-[0.25em] text-[var(--text-primary)] sm:text-2xl"
                    >
                      {brandName}
                    </span>
                  )}
                </Link>
              )}

              <nav dir={navigationDirection} className="hidden items-center gap-6 lg:flex xl:gap-8">
                {navLinks.map((link) => {
                  const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-200 ${
                        isActive ? "font-semibold text-[var(--accent-gold)]" : "text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="activeNavIndicator"
                          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--accent-gold-deep)]"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 sm:gap-4">
                {ordersLabel && (
                  <Link
                    href="/orders"
                    dir={navigationDirection}
                    className="hidden items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] md:inline-flex"
                  >
                    <RiFileList3Line className="h-4 w-4 text-[var(--accent-gold)]" />
                    <span>{ordersLabel}</span>
                  </Link>
                )}

                <div className="hidden sm:block">
                  <LanguageSwitcher />
                </div>

                <ThemeToggle />

                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={openDrawer}
                  className="relative flex items-center gap-2 border border-[var(--border-strong)]/10 bg-[var(--bg-card)]/90 p-2.5 text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--accent-gold-deep)] hover:text-[var(--accent-gold)] cursor-pointer"
                  aria-label={t("cart")}
                >
                  <RiShoppingBag3Line className="h-5 w-5" />
                  <span className="hidden text-xs font-semibold tracking-wider sm:inline">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={totalItemsCount}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.2 }}
                        className="inline-block"
                      >
                        {totalItemsCount}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  {totalItemsCount > 0 && (
                    <motion.span
                      key={totalItemsCount}
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-[var(--accent-gold-deep)] bg-[var(--bg-dark)] px-1 text-[10px] font-bold text-[var(--text-light)] sm:hidden"
                    >
                      {totalItemsCount}
                    </motion.span>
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
