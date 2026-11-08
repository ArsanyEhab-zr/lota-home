import { AboutPageContent } from "@/components/pages/AboutPageContent";
import { getPageMetadata } from "@/lib/serverSeo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return getPageMetadata("about", locale);
}

export default function AboutPage() {
  return <AboutPageContent />;
}
