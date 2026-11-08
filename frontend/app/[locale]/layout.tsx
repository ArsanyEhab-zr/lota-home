import React from "react";
import Script from "next/script";
import { notFound } from "next/navigation";
import { getMessages, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";
import { QueryProvider } from "@/providers/QueryProvider";
import { CartProvider } from "@/context/CartContext";
import { GuestProvider } from "@/context/GuestContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { MetaPageView } from "@/components/analytics/MetaPageView";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Cairo } from "next/font/google";
import "../globals.css";

const themeScript = `
  (function () {
    try {
      var storedTheme = localStorage.getItem("gazelle-theme");
      var theme = storedTheme === "light" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    } catch (error) {}
  })();
`;

const serifFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cairoFont = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-arabic",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const isRtl = locale === "ar";

  return (
    <html
      lang={locale}
      dir={isRtl ? "rtl" : "ltr"}
      data-theme="dark"
      suppressHydrationWarning
      className={`${serifFont.variable} ${sansFont.variable} ${cairoFont.variable} min-h-screen antialiased`}
      style={{
        fontFamily: isRtl
          ? "var(--font-arabic), var(--font-sans), sans-serif"
          : "var(--font-sans), sans-serif",
      }}
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-[var(--bg-dark)] selection:text-[var(--text-light)]">
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <QueryProvider>
            <GuestProvider>
              <CartProvider>
                <ScrollToTop />
                <MetaPageView />
                <div className="flex flex-col min-h-screen">
                  <Navbar />
                  <main className="flex-1">{children}</main>
                  <Footer />
                  <WhatsAppButton />
                </div>
              </CartProvider>
            </GuestProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
