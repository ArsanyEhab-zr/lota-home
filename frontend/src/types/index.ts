export interface ProductVariant {
  id: string;
  name: string;
  nameAr: string;
  color: string;
  colorAr: string;
  colorHex: string;
  inStock: boolean;
  sku: string;
  image?: string | null;
  images?: string[];
}

export interface ProductDimensions {
  width: string;
  height: string;
  depth: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  tagline: string;
  taglineAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  collectionId: string;
  collectionSlug: string;
  category: string;
  categoryAr: string;
  images: Array<string | null>;
  featuredImage: string;
  isFeatured: boolean;
  isNew: boolean;
  dimensions: ProductDimensions;
  material: string;
  materialAr: string;
  hardware: string;
  hardwareAr: string;
  closure: string;
  closureAr: string;
  strap: string;
  strapAr: string;
  care: string;
  careAr: string;
  stock: number;
  variants: ProductVariant[];
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  image: string | null;
  itemCount: number;
  featured: boolean;
}

export interface Address {
  id: string;
  label: "Home" | "Work" | "Other" | string;
  fullName: string;
  phone: string;
  country: string;
  city: string;
  area: string;
  street: string;
  building: string;
  floorApartment: string;
  details?: string;
  isDefault?: boolean;
}

/** Address payload accepted by the storefront API before it has a server ID. */
export type AddressInput = Omit<Address, "id"> & { id?: string };

/** A delivery destination configured by the store administrator. */
export interface DeliveryCity {
  /** Stable value stored on addresses and orders, for example `Cairo`. */
  value: string;
  /** Localized name for the active storefront locale. */
  label: string;
  nameAr: string;
  nameEn: string;
  deliveryFee: number;
}

export interface CartItem {
  productId: string;
  product: Product;
  selectedVariant: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";

export const paymentMethodIds = ["card", "cod", "wallet"] as const;

export type PaymentMethod = (typeof paymentMethodIds)[number];

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && paymentMethodIds.includes(value as PaymentMethod);
}

export interface PaymentMethodSetting {
  id: PaymentMethod;
  enabled: boolean;
  /** Whether this method can currently be used to submit a storefront order. */
  availableForCheckout?: boolean;
  name: string;
  nameAr: string;
  nameEn: string;
  description: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  productTitleAr: string;
  variantName: string;
  variantNameAr: string;
  colorHex: string;
  image: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
  noteAr?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
  };
  deliveryAddress: Address;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  /** Currency captured when the order was placed, not the current store setting. */
  currency: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentUrl?: string | null;
  clientSecret?: string | null;
  paymentReference?: string | null;
  status: OrderStatus;
  orderNotes?: string;
  timeline: OrderTimelineEvent[];
}

export interface CustomerSession {
  phone: string;
  fullName?: string;
  email?: string;
}
