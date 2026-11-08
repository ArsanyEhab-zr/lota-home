import { Order } from "@/types";

/**
 * Orders are deliberately kept in this browser so a guest can reopen the
 * "My Orders" page without providing a phone number or verification code.
 * The server remains the source of truth when an order is opened by number.
 */
const ORDER_STORAGE_KEY = "gazelle_luxury_orders_v1";
export const BROWSER_ORDERS_UPDATED_EVENT = "gazelle-browser-orders-updated";
const MAX_STORED_ORDERS = 50;

function canUseStorage() {
  return typeof window !== "undefined";
}

function isStoredOrder(value: unknown): value is Order {
  if (!value || typeof value !== "object") return false;

  const order = value as Partial<Order>;
  return (
    typeof order.id === "string" &&
    typeof order.orderNumber === "string" &&
    typeof order.createdAt === "string" &&
    Array.isArray(order.items)
  );
}

function sortByNewest(orders: Order[]) {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getStoredOrders(): Order[] {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return sortByNewest(parsed.filter(isStoredOrder));
  } catch {
    // A corrupt or inaccessible browser store should never block checkout.
    return [];
  }
}

export function getStoredOrder(orderReference: string): Order | undefined {
  const normalizedReference = orderReference.trim().toUpperCase();
  if (!normalizedReference) return undefined;

  return getStoredOrders().find(
    (order) =>
      order.orderNumber.trim().toUpperCase() === normalizedReference ||
      order.id.trim().toUpperCase() === normalizedReference
  );
}

export function saveOrderToBrowser(order: Order): void {
  if (!canUseStorage() || !isStoredOrder(order)) return;

  try {
    const currentOrders = getStoredOrders();
    const nextOrders = sortByNewest([
      order,
      ...currentOrders.filter(
        (storedOrder) =>
          storedOrder.id !== order.id &&
          storedOrder.orderNumber.toUpperCase() !== order.orderNumber.toUpperCase()
      ),
    ]).slice(0, MAX_STORED_ORDERS);

    window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(nextOrders));
    window.dispatchEvent(new Event(BROWSER_ORDERS_UPDATED_EVENT));
  } catch {
    // localStorage can be unavailable (for example, private browsing). The
    // placed order still succeeds and is accessible by its order number.
  }
}
