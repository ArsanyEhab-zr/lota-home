"use client";

import React, { useEffect, useState } from "react";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import {
  ApiLocale,
  isApiConnectionError,
  normalizeApiLocale,
} from "@/lib/apiClient";

const CONNECTION_TOAST_ID = "api-connection-error";

interface LocaleStore {
  get: () => ApiLocale;
  set: (locale: ApiLocale) => void;
}

function createLocaleStore(initialLocale: ApiLocale): LocaleStore {
  let currentLocale = initialLocale;

  return {
    get: () => currentLocale,
    set: (locale) => {
      currentLocale = locale;
    },
  };
}

function connectionMessage(locale: ApiLocale): string {
  return locale === "ar"
    ? "تعذّر الاتصال بالخدمة. يُرجى المحاولة مرة أخرى لاحقًا."
    : "We couldn't connect to the service. Please try again later.";
}

function createApiQueryClient(localeStore: LocaleStore) {
  const showConnectionError = (error: unknown) => {
    if (isApiConnectionError(error)) {
      toast.error(connectionMessage(localeStore.get()), {
        id: CONNECTION_TOAST_ID,
      });
    }
  };

  return new QueryClient({
    queryCache: new QueryCache({ onError: showConnectionError }),
    mutationCache: new MutationCache({ onError: showConnectionError }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const locale = normalizeApiLocale(useLocale());
  const [localeStore] = useState(() => createLocaleStore(locale));
  const [queryClient] = useState(() => createApiQueryClient(localeStore));

  useEffect(() => {
    localeStore.set(locale);
  }, [locale, localeStore]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--bg-card)",
            color: "var(--text-light)",
            border: "1px solid var(--accent-gold-deep)",
            padding: "12px 18px",
            fontSize: "14px",
            fontFamily: "inherit",
          },
        }}
      />
    </QueryClientProvider>
  );
}
