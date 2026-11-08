"use client";

import React from "react";
import { motion } from "framer-motion";

interface SectionHeaderProps {
  tag?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

export function SectionHeader({
  tag,
  title,
  subtitle,
  centered = true,
  className = "",
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`mb-12 md:mb-16 ${centered ? "text-center max-w-3xl mx-auto" : ""} ${className}`}
    >
      {tag && (
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="inline-block text-[11px] tracking-[0.25em] uppercase font-semibold text-[var(--accent-gold)] mb-3 px-3 py-1 bg-[var(--bg-secondary)] rounded-none border border-[var(--accent-sand)]"
        >
          {tag}
        </motion.span>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif text-[var(--text-primary)] tracking-tight leading-tight mb-4"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-sm sm:text-base md:text-lg text-[var(--text-secondary)] font-normal leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        whileInView={{ width: 64, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
        className={`h-[2px] bg-[var(--accent-gold-medium)] mt-5 ${
          centered ? "mx-auto" : ""
        }`}
      />
    </motion.div>
  );
}
