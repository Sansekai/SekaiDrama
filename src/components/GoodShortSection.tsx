"use client";

import { UnifiedMediaCard } from "./UnifiedMediaCard";
import { UnifiedMediaCardSkeleton } from "./UnifiedMediaCardSkeleton";
import { UnifiedErrorDisplay } from "./UnifiedErrorDisplay";
import { ProtectedSection, ProtectedHeading } from "./ProtectedElements";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import type { GoodShortItem } from "@/types/goodshort";

interface GoodShortSectionProps {
  title: string;
  dramas?: GoodShortItem[];
  isLoading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

export function GoodShortSection({ title, dramas, isLoading, error, onRetry }: GoodShortSectionProps) {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);

  if (error) {
    return (
      <ProtectedSection>
        <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground mb-4">
          {title}
        </ProtectedHeading>
        <UnifiedErrorDisplay 
          title={t.home.loadSectionFailed(title)}
          message={t.home.fetchDramaFailed}
          onRetry={onRetry}
        />
      </ProtectedSection>
    );
  }

  if (isLoading) {
    return (
      <ProtectedSection className="space-y-4">
        <div className="h-7 md:h-8 w-48 bg-white/10 rounded-lg animate-pulse mb-4" />
        
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <UnifiedMediaCardSkeleton key={i} />
          ))}
        </div>
      </ProtectedSection>
    );
  }

  return (
    <ProtectedSection>
      <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground mb-4">
        {title}
      </ProtectedHeading>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
        {dramas?.map((drama, index) => (
          <UnifiedMediaCard 
            key={`${drama.bookId}-${index}`} 
            index={index}
            title={drama.bookName}
            cover={drama.cover || ""}
            link={`/detail/goodshort/${drama.bookId}`}
            episodes={drama.chapterCount}

            topRightBadge={drama.viewCountDisplay ? {
              text: drama.viewCountDisplay,
              isTransparent: true,
            } : null}
          />
        ))}
      </div>
    </ProtectedSection>
  );
}
