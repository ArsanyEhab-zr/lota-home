"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/routing";

export function ScrollToTop() {
  const pathname = usePathname();
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    const previous = previousPathname.current;
    previousPathname.current = pathname;

    // Keep the products listing position when returning from a product page.
    if (previous?.startsWith("/products/") && pathname === "/products") return;

    // Let Next.js and the browser restore the initial page and anchor positions.
    if (previous === null || window.location.hash) return;

    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollToTop();
    const frame = requestAnimationFrame(scrollToTop);
    const timeout = setTimeout(scrollToTop, 50);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    };
  }, [pathname]);

  return null;
}
