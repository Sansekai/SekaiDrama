"use client";

import { GoodShortSection } from "./GoodShortSection";
import { InfiniteGoodShortSection } from "./InfiniteGoodShortSection";
import { useGoodShortLatest, useGoodShortTrending } from "@/hooks/useGoodShort";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";

export function GoodShortHome() {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);
  const { 
    data: latestData, 
    isLoading: loadingLatest, 
    error: errorLatest, 
    refetch: refetchLatest 
  } = useGoodShortLatest();

  const { 
    data: trendingData, 
    isLoading: loadingTrending, 
    error: errorTrending, 
    refetch: refetchTrending 
  } = useGoodShortTrending();

  return (
    <div className="space-y-8 animate-fade-up">
      <GoodShortSection
        title={t.home.latest}
        dramas={latestData}
        isLoading={loadingLatest}
        error={!!errorLatest}
        onRetry={() => refetchLatest()}
      />
      <GoodShortSection
        title={t.home.trending}
        dramas={trendingData}
        isLoading={loadingTrending}
        error={!!errorTrending}
        onRetry={() => refetchTrending()}
      />
      <InfiniteGoodShortSection title={t.home.more} />
    </div>
  );
}
