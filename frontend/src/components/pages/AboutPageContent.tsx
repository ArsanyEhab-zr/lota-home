"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  RiCompass3Line,
  RiShieldStarLine,
  RiSparkling2Line,
} from "react-icons/ri";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useHomeContent } from "@/hooks/useApi";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/AnimatedReveal";

type AboutPillar = {
  icon?: string;
  title?: string;
  description?: string;
};

type AboutPageData = {
  tag?: string;
  title?: string;
  intro?: string;
  story?: string;
  image?: string | null;
  showImage?: boolean;
  direction?: "rtl" | "ltr";
  pillars?: AboutPillar[];
};

const HOMEWARE_ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=1600&auto=format&fit=crop";

function PillarIcon({ icon }: { icon?: string }) {
  const className = "mx-auto h-8 w-8 text-[#f28e5c]";

  if (icon === "quality") {
    return <RiSparkling2Line className={className} />;
  }

  if (icon === "care") {
    return <RiCompass3Line className={className} />;
  }

  return <RiShieldStarLine className={className} />;
}

export function AboutPageContent() {
  const { data } = useHomeContent();
  const about = data?.data.aboutPage as AboutPageData | undefined;

  const direction = about?.direction === "rtl" ? "rtl" : "ltr";
  const isRtl = direction === "rtl";

  const defaultIntro = isRtl
    ? "لؤطة هوم - شريكك الموثوق لتجهيز البيت العصري بأعلى معايير الأناقة والجودة"
    : "Lota Home - Your trusted partner in curating stylish, durable homeware and appliances";

  const defaultStory = isRtl
    ? "انطلقت لؤطة هوم برؤية واضحة تهدف إلى إتاحة أفضل الأدوات المنزلية والأجهزة المبتكرة لكل بيت مصري وعربي. نختار بعناية كل قطعة من أجهزة المطبخ، ومستلزمات الضيافة، والديكور المنزلي لنجمع بين الأداء العالي والتصميم العصري، مع ضمان استبدال حقيقي وشحن سريع حتى باب منزلك."
    : "Lota Home was founded to bring top-tier home appliances and kitchenware to every household. We handpick each product to balance durability, modern aesthetics, and accessible luxury, backed by transparent warranty and speedy nationwide delivery.";

  const tag = about?.tag || (isRtl ? "عن لؤطة هوم" : "About Lota Home");
  const title = about?.title || (isRtl ? "بيتك يستحق الأفضل دائماً" : "Your Home Deserves the Best");
  const intro = about?.intro || defaultIntro;
  const story = about?.story || defaultStory;

  const [failedImage, setFailedImage] = React.useState<string | null>(null);
  const configuredImage = getSafeHttpUrl(about?.image) || HOMEWARE_ABOUT_IMAGE;
  const imgSrc = about?.showImage === false ? "" :
    configuredImage === failedImage ? HOMEWARE_ABOUT_IMAGE : configuredImage;

  const defaultPillars: AboutPillar[] = isRtl
    ? [
        {
          icon: "quality",
          title: "جودة مضمونة 100%",
          description: "أجهزة وأدوات منزلية مصنعة وفق أرقى معايير الجودة والأمان للمطبخ والمنزل.",
        },
        {
          icon: "care",
          title: "خدمة عملاء متميزة",
          description: "فريق دعم متفانٍ لخدمتكم ومساعدتكم قبل وبعد البيع لضمان راحتكم التامة.",
        },
        {
          icon: "shield",
          title: "استبدال واسترجاع مرن",
          description: "سياسة استبدال سلسة وسريعة مع ضمان حقيقي على كافة الأجهزة المعروضة.",
        },
      ]
    : [
        {
          icon: "quality",
          title: "100% Quality Guaranteed",
          description: "Kitchenware and smart appliances engineered to the highest safety and durability standards.",
        },
        {
          icon: "care",
          title: "Dedicated Support",
          description: "Our customer success team is available round-the-clock to guide and support your home needs.",
        },
        {
          icon: "shield",
          title: "Hassle-Free Warranty",
          description: "Transparent warranty policies with speedy exchange and returns for complete peace of mind.",
        },
      ];

  const pillars = about?.pillars?.length ? about.pillars : defaultPillars;

  return (
    <div
      className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-20"
      dir={direction}
      style={{ textAlign: isRtl ? "right" : "left" }}
    >
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={tag} title={title} />

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Column 1: Story & Intro */}
          <FadeIn
            direction={isRtl ? "left" : "right"}
            duration={0.8}
            delay={0.15}
            className={`space-y-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base ${
              imgSrc ? "lg:col-span-6" : "lg:col-span-12"
            }`}
          >
            {intro ? (
              <h3 className="font-sans text-2xl font-extrabold leading-snug text-[#0f3d46] sm:text-3xl">
                {intro}
              </h3>
            ) : null}
            {story ? (
              <p className="leading-relaxed text-[#4a676c] sm:text-base">
                {story}
              </p>
            ) : null}

            {/* Quick feature checklist */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-[var(--color-secondary-mint)]/40 p-3 text-xs font-bold text-[#0f3d46]">
                <span className="h-2 w-2 rounded-full bg-[#f28e5c]" />
                <span>{isRtl ? "توريدات معتمدة" : "Verified Supply"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[var(--color-secondary-mint)]/40 p-3 text-xs font-bold text-[#0f3d46]">
                <span className="h-2 w-2 rounded-full bg-[#628277]" />
                <span>{isRtl ? "توصيل سريع لكافة المحافظات" : "Fast Nationwide Delivery"}</span>
              </div>
            </div>
          </FadeIn>

          {/* Column 2: Real Next.js About Image */}
          {imgSrc ? (
            <motion.div
              initial={{ opacity: 0, x: isRtl ? 40 : -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="relative mx-auto w-full max-w-sm sm:max-w-md lg:col-span-6 lg:max-w-none"
            >
              <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-2xl shadow-[#0f3d46]/10">
                <Image
                  src={imgSrc}
                  alt={about?.title ?? (isRtl ? "عن لؤطة هوم" : "About Lota Home")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-105"
                  onError={() => setFailedImage(configuredImage)}
                />
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Pillars Grid */}
        {pillars?.length ? (
          <StaggerContainer
            stagger={0.12}
            className="grid grid-cols-1 gap-6 border-t border-[var(--border-subtle)] pt-12 md:grid-cols-3"
          >
            {pillars.map((pillar, index) => (
              <StaggerItem
                key={`${pillar.title ?? "pillar"}-${index}`}
                className="group space-y-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--brand-primary)]/40 hover:shadow-xl"
              >
                <div className="transition-transform duration-300 group-hover:scale-110">
                  <PillarIcon icon={pillar.icon} />
                </div>
                {pillar.title ? (
                  <h4 className="font-sans text-base font-bold text-[#0f3d46] transition-colors duration-300 group-hover:text-[#f28e5c]">
                    {pillar.title}
                  </h4>
                ) : null}
                {pillar.description ? (
                  <p className="text-xs leading-relaxed text-[#4a676c]">
                    {pillar.description}
                  </p>
                ) : null}
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : null}
      </div>
    </div>
  );
}
