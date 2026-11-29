"use client";

import { useMeloloLatest, useMeloloTrending } from "@/hooks/useMelolo";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { UnifiedMediaCard } from "./UnifiedMediaCard";
import { UnifiedErrorDisplay } from "./UnifiedErrorDisplay";
import { InfiniteMeloloSection } from "./InfiniteMeloloSection";
import { ProtectedSection, ProtectedHeading } from "./ProtectedElements";

function MeloloSectionSkeleton() {
  return (
    <ProtectedSection className="space-y-4">
      <div className="h-8 w-48 bg-muted/50 rounded animate-pulse" />
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
             <div className="aspect-[3/4] rounded-xl bg-muted/30 animate-pulse mb-2" />
             <div className="h-4 w-3/4 bg-muted/30 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </ProtectedSection>
  );
}

export function MeloloHome() {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);
  const { 
    data: latestData, 
    isLoading: loadingLatest, 
    error: errorLatest 
  } = useMeloloLatest();

  const { 
    data: trendingData, 
    isLoading: loadingTrending, 
    error: errorTrending 
  } = useMeloloTrending();

  if (errorLatest || errorTrending) {
    return (
      <UnifiedErrorDisplay 
        onRetry={() => window.location.reload()} 
      />
    );
  }

  if (loadingLatest || loadingTrending) {
    return (
      <div className="space-y-8 animate-fade-in">
        <MeloloSectionSkeleton />
        <MeloloSectionSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Trending Section */}
      {trendingData?.books && trendingData.books.length > 0 && (
        <ProtectedSection>
          <div className="mb-4 flex items-center justify-between">
             <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground">
               {t.home.hotNow}
             </ProtectedHeading>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
            {trendingData.books.map((book, index) => (
              <UnifiedMediaCard
                key={book.book_id}
                title={book.book_name}
                cover={book.thumb_url}
                link={`/detail/melolo/${book.book_id}`}
                episodes={book.episode_cnt || book.serial_count || 0} 
                topLeftBadge={null}
                index={index}
              />
            ))}
          </div>
        </ProtectedSection>
      )}

      {/* Latest Section */}
      {latestData?.books && latestData.books.length > 0 && (
        <ProtectedSection>
          <div className="mb-4 flex items-center justify-between">
             <ProtectedHeading level={2} className="font-display font-bold text-xl md:text-2xl text-foreground">
               {t.home.newReleases}
             </ProtectedHeading>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
            {latestData.books.map((book, index) => (
              <UnifiedMediaCard
                key={book.book_id}
                title={book.book_name}
                cover={book.thumb_url}
                link={`/detail/melolo/${book.book_id}`}
                episodes={book.episode_cnt || book.serial_count || 0}
                topLeftBadge={null}
                index={index}
              />
            ))}
          </div>
        </ProtectedSection>
      )}

      {/* Infinite Scroll Section */}
      <InfiniteMeloloSection title={t.home.more} />

      {!loadingLatest && !loadingTrending && !latestData?.books?.length && !trendingData?.books?.length && (
         <div className="text-center py-20 text-muted-foreground">
           {t.home.noContent}
         </div>
      )}
    </div>
  );
}
