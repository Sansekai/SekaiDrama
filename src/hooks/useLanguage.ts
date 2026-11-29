"use client";

import { create } from "zustand";

export type Language = "id" | "en";

export const LANGUAGE_STORAGE_KEY = "sekaidrama_lang";

function getInitialLanguage(): Language {
  if (typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === "id" || saved === "en") {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return "id";
}

interface LanguageState {
  language: Language;
  hydrated: boolean;
  setLanguage: (lang: Language) => void;
  setHydrated: () => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: getInitialLanguage(),
  hydrated: false,
  setLanguage: (language) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch {
        // Ignore storage access errors
      }
      document.documentElement.lang = language;
    }
    set({ language });
  },
  setHydrated: () => {
    set((state) => {
      if (typeof window !== "undefined") {
        document.documentElement.lang = state.language;
      }
      return { hydrated: true };
    });
  },
}));

export function useLanguage() {
  const { language, hydrated, setLanguage } = useLanguageStore();
  // Keep SSR and initial client hydration pass consistent on "id" before client mount
  const displayLanguage: Language = hydrated ? language : "id";

  return {
    language,
    displayLanguage,
    hydrated,
    setLanguage,
    isIndonesian: displayLanguage === "id",
    isEnglish: displayLanguage === "en",
  };
}
