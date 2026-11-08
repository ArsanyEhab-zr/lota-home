"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMetaEvent } from "@/lib/metaPixel";

export function MetaPageView() {
  const pathname = usePathname();
  const lastLocation = useRef<string | null>(null);

  useEffect(() => {
    if (lastLocation.current === pathname) return;
    lastLocation.current = pathname;
    trackMetaEvent("PageView");
  }, [pathname]);

  return null;
}
