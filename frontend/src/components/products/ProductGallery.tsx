"use client";

import React, { useState } from "react";
import Image from "next/image";
import { getSafeHttpUrl } from "@/lib/siteContent";
import { CatalogImagePlaceholder } from "@/components/ui/CatalogImagePlaceholder";

import { motion, AnimatePresence } from "framer-motion";

interface ProductGalleryProps {
  images: Array<string | null>;
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const usableImages = (Array.isArray(images) ? images : [])
    .map(getSafeHttpUrl)
    .filter((image): image is string => Boolean(image));
  const selectedIndex = usableImages[activeIdx] ? activeIdx : 0;
  const activeImage = usableImages[selectedIndex];

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      {/* Thumbnail Strip */}
      {usableImages.length > 1 && (
        <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto pb-2 lg:pb-0 shrink-0">
          {usableImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              className={`relative w-16 h-20 sm:w-20 sm:h-24 bg-[var(--bg-secondary)] border transition-all duration-300 shrink-0 cursor-pointer overflow-hidden ${
                selectedIndex === idx
                  ? "border-[var(--border-strong)] ring-2 ring-[var(--accent-gold-deep)] scale-102"
                  : "border-[var(--accent-sand)] opacity-70 hover:opacity-100 hover:border-[var(--accent-gold-deep)]"
              }`}
            >
              <Image
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Large Image */}
      <div className="relative flex-1 aspect-4/5 sm:aspect-square lg:aspect-4/5 bg-[var(--bg-secondary)] border border-[var(--accent-sand)] overflow-hidden shadow-sm">
        <AnimatePresence mode="wait">
          {activeImage ? (
            <motion.div
              key={activeImage}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <Image
                src={activeImage}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-center transition-transform duration-700 hover:scale-105"
              />
            </motion.div>
          ) : (
            <CatalogImagePlaceholder iconClassName="h-14 w-14" />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
