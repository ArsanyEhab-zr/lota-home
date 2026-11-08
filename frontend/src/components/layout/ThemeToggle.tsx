"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { RiMoonLine, RiSunLine } from "react-icons/ri";

type Theme = "dark" | "light";

const THEME_STORAGE_KEY = "gazelle-theme";
const THEME_CHANGE_EVENT = "gazelle-theme-change";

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
  return "dark";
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
      className="grid h-10 w-10 shrink-0 place-items-center border border-[var(--border-strong)]/40 bg-[var(--bg-card)] text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-gold)]"
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
    >
      {isDark ? <RiSunLine className="h-5 w-5" /> : <RiMoonLine className="h-5 w-5" />}
    </button>
  );
}
