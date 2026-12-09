import React from "react";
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
import { ThemeScript } from "@/components/layout/ThemeScript";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Cairo } from "next/font/google";
import "../globals.css";

export const metadata = {
  title: {
    template: "%s | لؤطة هوم",
    default: "لؤطة هوم - أدوات وأجهزة منزلية عصرية | Lota Home",
  },
  description: "متجر لؤطة هوم للأجهزة والأدوات المنزلية وتجهيزات الضيافة والديكور العصري",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
};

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
      data-theme="light"
      suppressHydrationWarning
      className={`${serifFont.variable} ${sansFont.variable} ${cairoFont.variable} min-h-screen antialiased`}
      style={{
        fontFamily: "var(--font-arabic), var(--font-sans), sans-serif",
      }}
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-[var(--accent-peach)] selection:text-white transition-colors duration-300 ease-in-out">
        <ThemeScript />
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
