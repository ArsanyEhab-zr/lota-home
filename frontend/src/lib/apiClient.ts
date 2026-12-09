export const API_LOCALES = ["ar", "en"] as const;

export type ApiLocale = (typeof API_LOCALES)[number];

export type ApiQueryValue = string | number | boolean | null | undefined;
export type ApiQueryParams = Record<string, ApiQueryValue>;

export interface ApiRequestOptions extends Omit<RequestInit, "headers"> {
  headers?: HeadersInit;
  locale?: ApiLocale | string;
  params?: ApiQueryParams;
}

/**
 * The public API URL is strictly loaded from process.env.NEXT_PUBLIC_API_URL
 * without hardcoded host fallbacks.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

/**
 * Retrieve the CSRF token cookie set by Laravel Sanctum if running in the browser.
 */
function getXsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Initialize Sanctum CSRF cookie for stateful authentication requests.
 */
export async function getCsrfCookie(): Promise<void> {
  const backendBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "");
  if (!backendBase) return;
  try {
    await fetch(`${backendBase}/sanctum/csrf-cookie`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch {
    // Graceful fallback if backend is offline or CSRF cookie is disabled
  }
}

export class ApiError extends Error {
  readonly status?: number;
  readonly payload?: unknown;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      payload?: unknown;
      isNetworkError?: boolean;
      cause?: unknown;
    } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.payload = options.payload;
    this.isNetworkError = options.isNetworkError ?? false;

    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
  }
}

export function normalizeApiLocale(locale?: string): ApiLocale {
  return locale === "en" ? "en" : "ar";
}

export function isApiConnectionError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.isNetworkError || (error.status !== undefined && error.status >= 500))
  );
}

export function buildApiUrl(
  path: string,
  { locale, params }: Pick<ApiRequestOptions, "locale" | "params"> = {}
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = API_BASE_URL || "/api";
  const url = base.startsWith("http")
    ? new URL(`${base}${normalizedPath}`)
    : new URL(
        `${base}${normalizedPath}`,
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
      );

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  // Locale is always controlled by the active storefront language, not callers.
  url.searchParams.set("locale", normalizeApiLocale(locale));

  return url.toString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getApiErrorMessage(payload: unknown, status: number): string {
  if (isRecord(payload) && typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }

  return `API request failed with status ${status}`;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const responseText = await response.text();

  if (!responseText) {
    return undefined;
  }

  try {
    return JSON.parse(responseText) as unknown;
  } catch {
    return responseText;
  }
}

async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { locale, params, headers: suppliedHeaders, ...requestInit } = options;
  const headers = new Headers(suppliedHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const xsrfToken = getXsrfToken();
  if (xsrfToken && !headers.has("X-XSRF-TOKEN")) {
    headers.set("X-XSRF-TOKEN", xsrfToken);
  }

  let response: Response;

  try {
    response = await fetch(buildApiUrl(path, { locale, params }), {
      credentials: requestInit.credentials ?? "include",
      ...requestInit,
      cache: "no-store",
      headers,
    });
  } catch (cause) {
    throw new ApiError("Unable to connect to the API", {
      isNetworkError: true,
      cause,
    });
  }

  const payload = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(getApiErrorMessage(payload, response.status), {
      status: response.status,
      payload,
    });
  }

  if (isRecord(payload) && payload.success === false) {
    throw new ApiError(getApiErrorMessage(payload, response.status), {
      status: response.status,
      payload,
    });
  }

  return payload as T;
}

export const apiClient = {
  request,

  get<T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "GET" });
  },

  post<T>(path: string, body?: BodyInit | null, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "POST", body });
  },

  put<T>(path: string, body?: BodyInit | null, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "PUT", body });
  },

  patch<T>(path: string, body?: BodyInit | null, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "PATCH", body });
  },

  delete<T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "DELETE" });
  },
};

export function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}
