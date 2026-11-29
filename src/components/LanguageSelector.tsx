"use client";

import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useLanguage, type Language } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function FlagID({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="8" fill="#CE1126" />
      <rect y="8" width="24" height="8" fill="#FFFFFF" />
    </svg>
  );
}

function FlagUS({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect y="0" width="24" height="1.23" fill="#B22234" />
      <rect y="2.46" width="24" height="1.23" fill="#B22234" />
      <rect y="4.92" width="24" height="1.23" fill="#B22234" />
      <rect y="7.38" width="24" height="1.23" fill="#B22234" />
      <rect y="9.85" width="24" height="1.23" fill="#B22234" />
      <rect y="12.31" width="24" height="1.23" fill="#B22234" />
      <rect y="14.77" width="24" height="1.23" fill="#B22234" />
      <rect width="10.5" height="8.62" fill="#3C3B6E" />
      <g fill="#FFFFFF">
        <circle cx="2" cy="1.8" r="0.55" />
        <circle cx="4.3" cy="1.8" r="0.55" />
        <circle cx="6.6" cy="1.8" r="0.55" />
        <circle cx="8.9" cy="1.8" r="0.55" />
        <circle cx="3.15" cy="3.5" r="0.55" />
        <circle cx="5.45" cy="3.5" r="0.55" />
        <circle cx="7.75" cy="3.5" r="0.55" />
        <circle cx="2" cy="5.2" r="0.55" />
        <circle cx="4.3" cy="5.2" r="0.55" />
        <circle cx="6.6" cy="5.2" r="0.55" />
        <circle cx="8.9" cy="5.2" r="0.55" />
        <circle cx="3.15" cy="6.9" r="0.55" />
        <circle cx="5.45" cy="6.9" r="0.55" />
        <circle cx="7.75" cy="6.9" r="0.55" />
      </g>
    </svg>
  );
}

const LANGUAGE_OPTIONS: {
  code: Language;
  shortLabel: string;
  label: string;
  Flag: typeof FlagID;
}[] = [
  {
    code: "id",
    shortLabel: "ID",
    label: "Indonesia",
    Flag: FlagID,
  },
  {
    code: "en",
    shortLabel: "EN",
    label: "English",
    Flag: FlagUS,
  },
];

export function LanguageSelector() {
  const { displayLanguage, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = getTranslations(displayLanguage);

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === displayLanguage) || LANGUAGE_OPTIONS[0];
  const CurrentFlag = currentOption.Flag;

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={t.header.languageAriaLabel}
        className={cn(
          "flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full transition-colors border",
          isOpen
            ? "bg-muted/80 border-primary/50"
            : "bg-muted/50 hover:bg-muted/80 border-border/50"
        )}
      >
        <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
        <span className="font-bold text-xs sm:text-sm text-foreground tracking-wide">
          {currentOption.shortLabel}
        </span>
        <CurrentFlag className="w-4 h-3 sm:w-5 sm:h-3.5 rounded-[2px] overflow-hidden flex-shrink-0 ring-1 ring-white/15" />
        <ChevronDown
          className={cn(
            "w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground transition-transform duration-200 flex-shrink-0",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          style={{ backgroundColor: "hsl(var(--card))" }}
          className="absolute right-0 mt-2 w-52 rounded-2xl bg-card border border-border shadow-2xl overflow-hidden z-50 animate-scale-in origin-top-right"
        >
          <div className="px-4 py-2.5 border-b border-border/60">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
              BAHASA / LANGUAGE
            </span>
          </div>

          <div className="py-1">
            {LANGUAGE_OPTIONS.map((option) => {
              const OptionFlag = option.Flag;
              const isSelected = option.code === displayLanguage;

              return (
                <button
                  key={option.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setLanguage(option.code);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left",
                    isSelected
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-foreground/90 hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <OptionFlag className="w-5 h-3.5 rounded-[2px] overflow-hidden flex-shrink-0 ring-1 ring-white/15" />
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 ml-auto text-primary flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
