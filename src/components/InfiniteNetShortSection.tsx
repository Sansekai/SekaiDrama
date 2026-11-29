"use client";

import { useEffect, useRef } from "react";
import { UnifiedMediaCard } from "./UnifiedMediaCard";
import { UnifiedMediaCardSkeleton } from "./UnifiedMediaCardSkeleton";
import { UnifiedErrorDisplay } from "./UnifiedErrorDisplay";
import { ProtectedSection, ProtectedHeading } from "./ProtectedElements";
import { useInfiniteNetShortDramas } from "@/hooks/useNetShort";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { Loader2 } from "lucide-react";

interface InfiniteNetShortSectionProps {
  title: string;
}

export function InfiniteNetShortSection({ title }: InfiniteNetShortSectionProps) {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteNetShortDramas();

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten pages into a single array of dramas
  const allDramas = data?.pages.flatMap((page) => page.data) || [];

  if (isError) {
    return (
      <ProtectedSection>
        <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground mb-4">
          {title}
        </ProtectedHeading>
        <UnifiedErrorDisplay
          title={t.home.loadSectionFailed(title)}
          message={t.home.fetchDramaFailed}
          onRetry={() => refetch()}
        />
      </ProtectedSection>
    );
  }

  if (isLoading || !data) {
    return (
      <ProtectedSection className="space-y-4">
        <div className="h-7 md:h-8 w-48 bg-white/10 rounded-lg animate-pulse mb-4" />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
          {Array.from({ length: 16 }).map((_, i) => (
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
        {allDramas.map((drama, index) => (
          <UnifiedMediaCard 
            key={`${drama.shortPlayId}-${index}`} 
            index={index}
            title={drama.title}
            cover={drama.cover}
            link={`/detail/netshort/${drama.shortPlayId}`}
            episodes={drama.totalEpisodes}
            topLeftBadge={drama.scriptName ? {
              text: drama.scriptName,
              color: "#E52E2E"
            } : null}
            topRightBadge={drama.heatScore ? {
              text: drama.heatScore,
              isTransparent: true
            } : null}
          />
        ))}
      </div>

      {/* Loading Indicator & Trigger */}
      <div ref={loadMoreRef} className="py-8 flex justify-center w-full">
        {isFetchingNextPage ? (
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        ) : hasNextPage ? (
          <div className="h-4" /> // Invisible trigger
        ) : (
          <p className="text-muted-foreground text-sm">{t.home.endOfList}</p>
        )}
      </div>
    </ProtectedSection>
  );
}
