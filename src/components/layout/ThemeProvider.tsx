"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

type Theme = "light" | "dark";
type ThemeContextValue = { theme: Theme; toggleTheme: () => void; isHydrated: boolean };

const ThemeContext = createContext<ThemeContextValue>({ theme: "light", toggleTheme: () => undefined, isHydrated: false });

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeToTheme(callback: () => void) {
  window.addEventListener("bookhunt-theme-change", callback);
  return () => window.removeEventListener("bookhunt-theme-change", callback);
}

function applyTheme(nextTheme: Theme) {
  document.documentElement.dataset.theme = nextTheme;
  window.dispatchEvent(new Event("bookhunt-theme-change"));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, (): Theme => "light");
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyPreference = () => {
      const stored = window.localStorage.getItem("bookhunt-theme");
      applyTheme(stored === "light" || stored === "dark" ? stored : media.matches ? "dark" : "light");
    };
    const applySystemPreference = () => {
      if (!window.localStorage.getItem("bookhunt-theme")) applyTheme(media.matches ? "dark" : "light");
    };
    applyPreference();
    const hydrationFrame = window.requestAnimationFrame(() => setIsHydrated(true));
    media.addEventListener("change", applySystemPreference);
    return () => {
      window.cancelAnimationFrame(hydrationFrame);
      media.removeEventListener("change", applySystemPreference);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = getThemeSnapshot() === "dark" ? "light" : "dark";
    window.localStorage.setItem("bookhunt-theme", nextTheme);
    applyTheme(nextTheme);
  };

  return <ThemeContext.Provider value={{ theme: isHydrated ? theme : "light", toggleTheme, isHydrated }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
