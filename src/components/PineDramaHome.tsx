"use client";

import { PineDramaSection } from "./PineDramaSection";
import { InfinitePineDramaSection } from "./InfinitePineDramaSection";
import { usePineDramaTrending } from "@/hooks/usePineDrama";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";

export function PineDramaHome() {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);
  const { 
    data: trendingData, 
    isLoading: loadingTrending, 
    error: errorTrending, 
    refetch: refetchTrending 
  } = usePineDramaTrending();

  return (
    <div className="space-y-8 animate-fade-up">
      <PineDramaSection
        title={t.home.trending}
        dramas={trendingData}
        isLoading={loadingTrending}
        error={!!errorTrending}
        onRetry={() => refetchTrending()}
      />
      <InfinitePineDramaSection title={t.home.more} />
    </div>
  );
}
