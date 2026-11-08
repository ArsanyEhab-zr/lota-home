import React from "react";
import { Link } from "@/i18n/routing";
import { IconType } from "react-icons";
import { RiShoppingBag3Line } from "react-icons/ri";

interface EmptyStateProps {
  icon?: IconType;
  title: string;
  description: string;
  ctaText?: string;
  ctaHref?: string;
}

export function EmptyState({
  icon: Icon = RiShoppingBag3Line,
  title,
  description,
  ctaText,
  ctaHref = "/products",
}: EmptyStateProps) {
  return (
    <div className="text-center py-16 px-4 bg-[var(--bg-card)] border border-[var(--accent-sand)] max-w-lg mx-auto space-y-4">
      <div className="w-16 h-16 rounded-full bg-[var(--bg-primary)] border border-[var(--accent-sand)] flex items-center justify-center mx-auto text-[var(--accent-gold)]">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {ctaText && (
        <div className="pt-2">
          <Link
            href={ctaHref}
            className="inline-block px-8 py-3.5 bg-[var(--bg-dark)] text-[var(--text-light)] text-xs uppercase tracking-widest font-semibold hover:bg-[var(--accent-gold-dark)] transition-colors"
          >
            {ctaText}
          </Link>
        </div>
      )}
    </div>
  );
}
