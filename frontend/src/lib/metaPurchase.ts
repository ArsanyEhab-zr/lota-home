const purchaseKey = (orderNumber: string) => `meta_pending_purchase_${orderNumber}`;
const legacyKey = "meta_pending_purchase";

export function markPendingMetaPurchase(orderNumber: string) {
  try {
    localStorage.setItem(purchaseKey(orderNumber), "1");
  } catch {
    try {
      sessionStorage.setItem(legacyKey, orderNumber);
    } catch {
      // Browser storage must not block an order.
    }
  }
}

export function claimPendingMetaPurchase(orderNumber: string): boolean {
  try {
    if (localStorage.getItem(purchaseKey(orderNumber)) === "1") {
      localStorage.removeItem(purchaseKey(orderNumber));
      return true;
    }
  } catch {
    // Check the session fallback below.
  }

  try {
    if (sessionStorage.getItem(legacyKey) === orderNumber) {
      sessionStorage.removeItem(legacyKey);
      return true;
    }
  } catch {
    // Tracking must not interrupt the success page.
  }
  return false;
}
