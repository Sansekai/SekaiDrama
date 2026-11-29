"use client";

import { DramaNovaSection } from "./DramaNovaSection";
import { InfiniteDramaNovaSection } from "./InfiniteDramaNovaSection";
import { useDramaNovaDrama18, useDramaNovaKomik } from "@/hooks/useDramaNova";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";

export function DramaNovaHome() {
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);
  const { 
    data: drama18Data, 
    isLoading: loadingDrama18, 
    error: errorDrama18, 
    refetch: refetchDrama18 
  } = useDramaNovaDrama18();

  const { 
    data: komikData, 
    isLoading: loadingKomik, 
    error: errorKomik, 
    refetch: refetchKomik 
  } = useDramaNovaKomik();

  return (
    <div className="space-y-8 animate-fade-up">
      <DramaNovaSection
        title={t.home.drama18}
        dramas={drama18Data}
        isLoading={loadingDrama18}
        error={!!errorDrama18}
        onRetry={() => refetchDrama18()}
      />
      <DramaNovaSection
        title={t.home.komik}
        dramas={komikData}
        isLoading={loadingKomik}
        error={!!errorKomik}
        onRetry={() => refetchKomik()}
      />
      <InfiniteDramaNovaSection title={t.home.more} />
    </div>
  );
}
