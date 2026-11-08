import { setRequestLocale } from "next-intl/server";
import { HomeContactSection } from "@/components/home/HomeContactSection";
import { getPageMetadata } from "@/lib/serverSeo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return getPageMetadata("contact", locale);
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <HomeContactSection />
    </div>
  );
}
