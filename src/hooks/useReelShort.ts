import { useQuery } from "@tanstack/react-query";
import type {
  ReelShortHomepageResponse,
  ReelShortSearchResponse,
} from "@/types/reelshort";

import { fetchJson } from "@/lib/fetcher";
import { useLanguage } from "@/hooks/useLanguage";

const API_BASE = "/api/reelshort";

export interface ReelShortDetailData {
  success: boolean;
  bookId: string;
  title: string;
  cover: string;
  description: string;
  totalEpisodes: number;
}

export interface ReelShortVideoItem {
  url: string;
  encode: string;
  quality: number;
  bitrate: string;
}

export interface ReelShortEpisodeData {
  success: boolean;
  isLocked: boolean;
  videoList: ReelShortVideoItem[];
}

export function useReelShortHomepage() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["reelshort", "homepage", language],
    queryFn: () => fetchJson<ReelShortHomepageResponse>(`${API_BASE}/homepage?lang=${language}`),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useReelShortSearch(query: string) {
  const normalizedQuery = query.trim();
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["reelshort", "search", normalizedQuery, language],
    queryFn: async () => {
         if (!normalizedQuery) return { success: true, data: [] };
         return fetchJson<ReelShortSearchResponse>(`${API_BASE}/search?query=${encodeURIComponent(normalizedQuery)}&lang=${language}`);
    },
    enabled: normalizedQuery.length > 0,
    staleTime: 1000 * 60 * 2,
  });
}

export function useReelShortDetail(bookId: string) {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["reelshort", "detail", bookId, language],
    queryFn: () => fetchJson<ReelShortDetailData>(`${API_BASE}/detail?bookId=${encodeURIComponent(bookId)}&lang=${language}`),
    enabled: !!bookId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useReelShortWatch(bookId: string, episodeNumber: number) {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["reelshort", "episode", bookId, episodeNumber, language],
    queryFn: () =>
      fetchJson<ReelShortEpisodeData>(
        `${API_BASE}/watch?bookId=${encodeURIComponent(bookId)}&episodeNumber=${episodeNumber}&lang=${language}`
      ),
    enabled: !!bookId && episodeNumber > 0,
    staleTime: 1000 * 60 * 5,
  });
}
