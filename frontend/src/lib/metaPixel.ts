import { API_BASE_URL } from "./apiClient";

type MetaEventName = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

type MetaEventData = {
  value?: number;
  currency?: string;
  content_ids?: string[];
  content_type?: "product";
  contents?: Array<{ id: string; quantity: number; item_price: number }>;
  num_items?: number;
};

type FacebookPixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: FacebookPixel;
    _fbq?: FacebookPixel;
  }
}

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export function initializeMetaPixel() {
  if (!pixelId || typeof window === "undefined" || window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue?.push(args);
  } as FacebookPixel;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("init", pixelId);
}

function createEventId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
}

function readCookie(name: string): string | undefined {
  try {
    const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${name}=`));
    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : undefined;
  } catch {
    return undefined;
  }
}

export function trackMetaEvent(eventName: MetaEventName, customData: MetaEventData = {}, eventId?: string) {
  if (!pixelId || typeof window === "undefined") return;

  try {
    const matchingEventId = eventId ?? createEventId();

    try {
      initializeMetaPixel();
      window.fbq?.("track", eventName, customData, { eventID: matchingEventId });
    } catch {
      // The Laravel event can still be sent if the Pixel is blocked.
    }

    void fetch(`${API_BASE_URL}/meta/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        eventId: matchingEventId,
        eventSourceUrl: window.location.href,
        customData,
        fbp: readCookie("_fbp"),
        fbc: readCookie("_fbc"),
      }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) console.warn("Meta server event failed", response.status);
    }).catch(() => {
      // Tracking must never interrupt shopping or payment.
      console.warn("Meta server event could not be sent");
    });
  } catch {
    // Tracking must never interrupt shopping or payment.
  }
}
