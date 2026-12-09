"use client";

import React, { useEffect } from "react";
import { useServerInsertedHTML } from "next/navigation";

const themeScript = `
  (function () {
    try {
      var storedTheme = localStorage.getItem("lota-theme");
      var theme = storedTheme === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    } catch (error) {}
  })();
`;

export function ThemeScript() {
  useServerInsertedHTML(() => (
    <script
      id="theme-script"
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  ));

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("lota-theme");
      if (storedTheme === "dark" || storedTheme === "light") {
        document.documentElement.dataset.theme = storedTheme;
        document.documentElement.style.colorScheme = storedTheme;
      }
    } catch {}
  }, []);

  return null;
}

