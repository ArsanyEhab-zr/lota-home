import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  PolicyPage,
  type PolicyPageContent,
  type PolicySection,
} from "@/components/pages/PolicyPage";
import { getPageMetadata } from "@/lib/serverSeo";
import {
  formatPolicyLastUpdated,
  getEditablePolicyContent,
} from "@/lib/serverPolicyContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return getPageMetadata("delivery-shipping-policy", locale);
}

export default async function DeliveryShippingPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, editableContent] = await Promise.all([
    getTranslations({ locale, namespace: "deliveryShippingPolicy" }),
    getEditablePolicyContent("delivery-shipping-policy", locale),
  ]);
  const fallbackContent: PolicyPageContent = {
    eyebrow: t("eyebrow"),
    title: t("title"),
    intro: t("intro"),
    lastUpdatedLabel: t("lastUpdatedLabel"),
    lastUpdated: t("lastUpdated"),
    sections: t.raw("sections") as PolicySection[],
    direction: locale === "ar" ? "rtl" : "ltr",
  };
  const lastUpdated = editableContent
    ? formatPolicyLastUpdated(editableContent.lastUpdatedAt, editableContent.contentLocale)
    : undefined;
  const contentTranslations =
    editableContent && editableContent.contentLocale !== locale
      ? await getTranslations({
          locale: editableContent.contentLocale,
          namespace: "deliveryShippingPolicy",
        })
      : t;
  const content: PolicyPageContent =
    editableContent && lastUpdated
      ? {
          eyebrow: editableContent.eyebrow,
          title: editableContent.title,
          intro: editableContent.intro,
          lastUpdatedLabel: contentTranslations("lastUpdatedLabel"),
          lastUpdated,
          sections: editableContent.sections,
          direction: editableContent.direction,
        }
      : fallbackContent;

  return <PolicyPage {...content} />;
}
