"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { RiMoonLine, RiSunLine } from "react-icons/ri";

type Theme = "dark" | "light";

const THEME_STORAGE_KEY = "lota-theme";
const THEME_CHANGE_EVENT = "lota-theme-change";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}

  window.dispatchEvent(new CustomEvent<Theme>(THEME_CHANGE_EVENT, { detail: theme }));
}

function getAppliedTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeToTheme(onStoreChange: () => void) {
  const syncTheme = () => onStoreChange();
  const syncStorageTheme = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      const theme: Theme = event.newValue === "light" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      onStoreChange();
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
  window.addEventListener("storage", syncStorageTheme);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
    window.removeEventListener("storage", syncStorageTheme);
  };
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeToggle() {
  const t = useTranslations("theme");
  const theme = useSyncExternalStore(subscribeToTheme, getAppliedTheme, getServerTheme);
  const isDark = theme === "dark";
  const label = isDark ? t("switchToLight") : t("switchToDark");

  function toggleTheme() {
    applyTheme(isDark ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--color-secondary-mint)]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] cursor-pointer"
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
    >
      {isDark ? <RiSunLine className="h-5 w-5" /> : <RiMoonLine className="h-5 w-5" />}
    </button>
  );
}
