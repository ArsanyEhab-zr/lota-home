"use client";

import Image from "next/image";
import {
  RiCompass3Line,
  RiShieldStarLine,
  RiSparkling2Line,
} from "react-icons/ri";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useHomeContent } from "@/hooks/useApi";
import { getSafeHttpUrl } from "@/lib/siteContent";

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

function PillarIcon({ icon }: { icon?: string }) {
  const className = "mx-auto h-8 w-8 text-[var(--accent-gold)]";

  if (icon === "quality") {
    return <RiSparkling2Line className={className} />;
  }

  if (icon === "care") {
    return <RiCompass3Line className={className} />;
  }

  return <RiShieldStarLine className={className} />;
}

import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/AnimatedReveal";
import { motion } from "framer-motion";

export function AboutPageContent() {
  const { data } = useHomeContent();
  const about = data?.data.aboutPage as AboutPageData | undefined;

  if (!about) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] px-4 py-12 sm:py-20" aria-busy="true">
        <div className="mx-auto max-w-7xl animate-pulse space-y-10">
          <div className="h-10 w-2/3 bg-[var(--accent-sand)]" />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="aspect-4/5 bg-[var(--accent-sand)] lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <div className="h-8 w-4/5 bg-[var(--accent-sand)]" />
              <div className="h-24 bg-[var(--accent-sand)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const direction = about.direction === "rtl" ? "rtl" : "ltr";
  const isRtl = direction === "rtl";
  const image = about.showImage === false ? undefined : getSafeHttpUrl(about.image);

  return (
    <div
      className="min-h-screen bg-[var(--bg-primary)] py-12 sm:py-20"
      dir={direction}
      style={{ textAlign: direction === "rtl" ? "right" : "left" }}
    >
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={about.tag ?? ""} title={about.title ?? ""} />

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {image ? (
            <motion.div
              initial={{ opacity: 0, x: isRtl ? 40 : -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="relative aspect-4/5 overflow-hidden border border-[var(--accent-sand)] bg-[var(--bg-secondary)] shadow-xl lg:col-span-6"
            >
              <Image
                src={image}
                alt={about.title ?? ""}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-1000 hover:scale-105"
              />
            </motion.div>
          ) : null}

          <FadeIn
            direction={isRtl ? "left" : "right"}
            duration={0.8}
            delay={0.15}
            className={`${image ? "lg:col-span-6" : "lg:col-span-12"} space-y-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base`}
          >
            {about.intro ? (
              <h3 className="font-serif text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
                {about.intro}
              </h3>
            ) : null}
            {about.story ? <p>{about.story}</p> : null}
          </FadeIn>
        </div>

        {about.pillars?.length ? (
          <StaggerContainer
            stagger={0.12}
            className="grid grid-cols-1 gap-6 border-t border-[var(--accent-sand)] pt-12 md:grid-cols-3"
          >
            {about.pillars.map((pillar, index) => (
              <StaggerItem
                key={`${pillar.title ?? "pillar"}-${index}`}
                className="group space-y-3 border border-[var(--accent-sand)] bg-[var(--bg-card)] p-6 text-center shadow-xs transition-all duration-500 hover:-translate-y-2 hover:border-[var(--accent-gold)] hover:shadow-xl"
              >
                <div className="transition-transform duration-300 group-hover:scale-110">
                  <PillarIcon icon={pillar.icon} />
                </div>
                {pillar.title ? (
                  <h4 className="font-serif text-base font-bold text-[var(--text-primary)] transition-colors duration-300 group-hover:text-[var(--accent-gold)]">
                    {pillar.title}
                  </h4>
                ) : null}
                {pillar.description ? (
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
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
