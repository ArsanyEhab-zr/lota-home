"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import {
  ApiLocale,
  ApiQueryParams,
  apiClient,
  jsonBody,
  normalizeApiLocale,
} from "@/lib/apiClient";
import {
  Address,
  AddressInput,
  Collection,
  DeliveryCity,
  Order,
  PaymentMethod,
  PaymentMethodSetting,
  Product,
} from "@/types";
import { saveOrderToBrowser } from "@/lib/orderStorage";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

export interface ShippingSettings {
  /** Controls the optional subtotal-based free-delivery promotion. */
  freeShippingEnabled?: boolean;
  freeThreshold?: number;
  deliveryFee?: number;
}

export interface SiteSettings {
  address?: string | null;
  currency?: string;
  shipping?: ShippingSettings;
  deliveryCities?: DeliveryCity[];
  paymentMethods?: PaymentMethodSetting[];
  [key: string]: unknown;
}

export interface HomeContent {
  hero?: Record<string, unknown>;
  about?: Record<string, unknown>;
  collections?: Collection[];
  products?: Product[];
  contact?: Record<string, unknown>;
  footer?: Record<string, unknown>;
  navigation?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ProductFilters {
  collection?: string;
  category?: string;
  search?: string;
  sort?: string;
  featured?: boolean;
  limit?: number;
}

function useApiLocale(): ApiLocale {
  return normalizeApiLocale(useLocale());
}

function localizedQueryKey(name: string, locale: ApiLocale, input?: unknown) {
  return input === undefined ? [name, locale] : [name, locale, input];
}

function productParams(filters?: ProductFilters): ApiQueryParams {
  return {
    collection: filters?.collection,
    category: filters?.category,
    search: filters?.search,
    sort: filters?.sort,
    featured: filters?.featured ? true : undefined,
    limit: filters?.limit,
  };
}

export function useSiteSettings() {
  const locale = useApiLocale();

  return useQuery<ApiResponse<SiteSettings>>({
    queryKey: localizedQueryKey("site-settings", locale),
    queryFn: () => apiClient.get<ApiResponse<SiteSettings>>("/site-settings", { locale }),
  });
}

export function useHomeContent() {
  const locale = useApiLocale();

  return useQuery<ApiResponse<HomeContent>>({
    queryKey: localizedQueryKey("home", locale),
    queryFn: () => apiClient.get<ApiResponse<HomeContent>>("/home", { locale }),
    refetchOnWindowFocus: "always",
  });
}

export function useProducts(filters?: ProductFilters) {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Product[]>>({
    queryKey: localizedQueryKey("products", locale, filters),
    queryFn: () =>
      apiClient.get<ApiResponse<Product[]>>("/products", {
        locale,
        params: productParams(filters),
      }),
  });
}

export function useProduct(slug: string) {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Product> & { related: Product[] }>({
    queryKey: localizedQueryKey("product", locale, slug),
    queryFn: () =>
      apiClient.get<ApiResponse<Product> & { related: Product[] }>(
        `/products/${encodeURIComponent(slug)}`,
        { locale }
      ),
    enabled: Boolean(slug),
  });
}

export function useCollections() {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Collection[]>>({
    queryKey: localizedQueryKey("collections", locale),
    queryFn: () => apiClient.get<ApiResponse<Collection[]>>("/collections", { locale }),
  });
}

export function useCollection(slug: string) {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Collection> & { products: Product[] }>({
    queryKey: localizedQueryKey("collection", locale, slug),
    queryFn: () =>
      apiClient.get<ApiResponse<Collection> & { products: Product[] }>(
        `/collections/${encodeURIComponent(slug)}`,
        { locale }
      ),
    enabled: Boolean(slug),
  });
}

/** Fetch an order by its customer-facing order number. */
export function useOrder(orderNumber: string) {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Order>>({
    queryKey: localizedQueryKey("order", locale, orderNumber),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Order>>(
        `/orders/lookup/${encodeURIComponent(orderNumber.trim())}`,
        { locale }
      );
      saveOrderToBrowser(response.data);
      return response;
    },
    enabled: Boolean(orderNumber.trim()),
    refetchInterval: 15_000,
  });
}

/** Look up an order entered manually by its customer-facing reference. */
export function useOrderLookup() {
  const locale = useApiLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderNumber: string) =>
      apiClient.get<ApiResponse<Order>>(
        `/orders/lookup/${encodeURIComponent(orderNumber.trim())}`,
        { locale }
      ),
    onSuccess: (response) => {
      saveOrderToBrowser(response.data);
      queryClient.setQueryData<ApiResponse<Order>>(
        localizedQueryKey("order", locale, response.data.orderNumber),
        response
      );
    },
  });
}

export function useAddresses(phone?: string) {
  const locale = useApiLocale();

  return useQuery<ApiResponse<Address[]>>({
    queryKey: localizedQueryKey("addresses", locale, phone),
    queryFn: () =>
      apiClient.get<ApiResponse<Address[]>>("/addresses", {
        locale,
        params: { phone },
      }),
    enabled: Boolean(phone),
  });
}

export function useSaveAddress() {
  const locale = useApiLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, address }: { phone: string; address: AddressInput }) =>
      apiClient.post<ApiResponse<Address>>("/addresses", jsonBody({ phone, address }), {
        locale,
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: (response, variables) => {
      const queryKey = localizedQueryKey("addresses", locale, variables.phone);

      queryClient.setQueryData<ApiResponse<Address[]>>(queryKey, (current) => {
        const previous = current?.data ?? [];
        const data = [
          response.data,
          ...previous.filter((address) => address.id !== response.data.id),
        ];

        return { success: true, data };
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useDeleteAddress() {
  const locale = useApiLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, addressId }: { phone: string; addressId: string }) =>
      apiClient.delete<ApiResponse<unknown>>("/addresses", {
        locale,
        params: { phone, addressId },
      }),
    onSuccess: (_, variables) => {
      const queryKey = localizedQueryKey("addresses", locale, variables.phone);

      queryClient.setQueryData<ApiResponse<Address[]>>(queryKey, (current) => {
        if (!current) return current;

        return {
          ...current,
          data: current.data.filter((address) => address.id !== variables.addressId),
        };
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useCreateOrder() {
  const locale = useApiLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderPayload: {
      customer: { fullName: string; phone: string; email: string };
      deliveryAddress: Address;
      items: Array<{ productId: string; variantId: string; quantity: number }>;
      paymentMethod: PaymentMethod;
      orderNotes?: string;
    }) =>
      apiClient.post<ApiResponse<Order>>("/orders", jsonBody(orderPayload), {
        locale,
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: (data) => {
      saveOrderToBrowser(data.data);
      const phone = data.data?.customer?.phone;

      if (phone) {
        queryClient.invalidateQueries({
          queryKey: localizedQueryKey("addresses", locale, phone),
        });
      }
    },
  });
}

export function useSubmitContact() {
  const locale = useApiLocale();

  return useMutation({
    mutationFn: (payload: { name: string; email?: string; phone?: string; message: string }) =>
      apiClient.post<ApiResponse<unknown>>("/contact", jsonBody(payload), {
        locale,
        headers: { "Content-Type": "application/json" },
      }),
  });
}
