import { Hero } from "@/components/home/Hero";
import { HomeContactSection } from "@/components/home/HomeContactSection";
import { HomeProductsSection } from "@/components/home/HomeProductsSection";
import { getPageMetadata } from "@/lib/serverSeo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return getPageMetadata("home", locale);
}

export default function HomePage() {
  return (
    <div className="space-y-0">
      <Hero />
      <HomeProductsSection />
      <HomeContactSection />
    </div>
  );
}
