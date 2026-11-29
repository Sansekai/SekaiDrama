import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import type { Drama, SearchResult } from "@/types/drama";
import { useLanguage } from "@/hooks/useLanguage";

const API_BASE = "/api/dramabox";

import { fetchJson } from "@/lib/fetcher";

const REC_API_BASE = "/api/reelshort";

// Infinite Scroll Hook for DramaBox "Lainnya"
export function useInfiniteForYouDramas() {
  const { language } = useLanguage();

  return useInfiniteQuery({
    queryKey: ["dramas", "foryou", "infinite", language],
    queryFn: ({ pageParam = 1 }) => fetchJson<Drama[]>(`${API_BASE}/foryou?page=${pageParam}&lang=${language}`),
    initialPageParam: 1,
    getNextPageParam: (lastPage: Drama[], allPages: Drama[][]) => {
        // Stop if we received no data or less than expected
        // Also limit to 100 pages as requested
        if (!lastPage || lastPage.length === 0 || allPages.length >= 100) return undefined;
        return allPages.length + 1;
    },
    staleTime: 1000 * 60 * 5,
  });
}

// Infinite Scroll Hook for ReelShort "Lainnya"
export function useInfiniteReelShortDramas() {
  const { language } = useLanguage();

  return useInfiniteQuery({
    queryKey: ["reels", "foryou", "infinite", language],
    queryFn: ({ pageParam = 1 }) => fetchJson<Drama[]>(`${REC_API_BASE}/foryou?page=${pageParam}&lang=${language}`),
    initialPageParam: 1,
    getNextPageParam: (lastPage: Drama[], allPages: Drama[][]) => {
        if (!lastPage || lastPage.length === 0 || allPages.length >= 100) return undefined;
        return allPages.length + 1;
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ... existing imports

export function useForYouDramas() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["dramas", "foryou", language],
    queryFn: () => fetchJson<Drama[]>(`${API_BASE}/foryou?lang=${language}`),
    staleTime: 1000 * 60 * 5,
  });
}

export function useLatestDramas() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["dramas", "latest", language],
    queryFn: () => fetchJson<Drama[]>(`${API_BASE}/latest?lang=${language}`),
    staleTime: 1000 * 60 * 5,
  });
}

export function useTrendingDramas() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["dramas", "trending", language],
    queryFn: () => fetchJson<Drama[]>(`${API_BASE}/trending?lang=${language}`),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSearchDramas(query: string) {
  const normalizedQuery = query.trim();
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["dramas", "search", normalizedQuery, language],
    queryFn: async () => {
         if (!normalizedQuery) return [];
         return fetchJson<SearchResult[]>(`${API_BASE}/search?query=${encodeURIComponent(normalizedQuery)}&lang=${language}`);
    },
    enabled: normalizedQuery.length > 0,
    staleTime: 1000 * 60 * 2,
  });
}

export function useDubindoDramas() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["dramas", "dubindo", language],
    queryFn: () => fetchJson<Drama[]>(`${API_BASE}/dubindo?lang=${language}`),
    staleTime: 1000 * 60 * 5,
  });
}

