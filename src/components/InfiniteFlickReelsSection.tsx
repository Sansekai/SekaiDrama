"use client";

import { useEffect, useRef } from "react";
import { UnifiedMediaCard } from "./UnifiedMediaCard";
import { UnifiedMediaCardSkeleton } from "./UnifiedMediaCardSkeleton";
import { UnifiedErrorDisplay } from "./UnifiedErrorDisplay";
import { ProtectedSection, ProtectedHeading } from "./ProtectedElements";
import { useInfiniteFlickReelsDramas } from "@/hooks/useFlickReels";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { Loader2 } from "lucide-react";

interface InfiniteFlickReelsSectionProps {
  title: string;
}

export function InfiniteFlickReelsSection({ title }: InfiniteFlickReelsSectionProps) {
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
  } = useInfiniteFlickReelsDramas();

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

  if (!isLoading && data && allDramas.length === 0) {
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

  return (
    <ProtectedSection>
      <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground mb-4">
        {title}
      </ProtectedHeading>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
        {allDramas.map((drama, index) => (
          <UnifiedMediaCard
            key={`${drama.playletId}-${index}`}
            index={index}
            title={drama.title}
            cover={drama.cover}
            link={`/detail/flickreels/${drama.playletId}`}
            episodes={drama.totalEpisodes}
          />
        ))}
      </div>

      <div ref={loadMoreRef} className="py-8 flex justify-center w-full">
        {isFetchingNextPage ? (
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        ) : hasNextPage ? (
          <div className="h-4" />
        ) : (
          <p className="text-muted-foreground text-sm">{t.home.endOfList}</p>
        )}
      </div>
    </ProtectedSection>
  );
}
