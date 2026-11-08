import type { ProductVariant } from "@/types";

export function variantLabel(variant: ProductVariant, locale: string): string {
  const name = locale === "ar" ? variant.nameAr || variant.name : variant.name || variant.nameAr;
  const color = locale === "ar" ? variant.colorAr || variant.color : variant.color || variant.colorAr;
  return color?.trim() || name?.trim() || variant.sku || "";
}
