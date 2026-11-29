import { useQuery } from "@tanstack/react-query";
import type { DramaDetailResponse, Episode } from "@/types/drama";
import { fetchJson } from "@/lib/fetcher";
import { useLanguage } from "@/hooks/useLanguage";

const API_BASE = "/api/dramabox";

export function useDramaDetail(bookId: string) {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ["drama", "detail", bookId, language],
    queryFn: () => fetchJson<DramaDetailResponse>(`${API_BASE}/detail/${bookId}?lang=${language}`),
    enabled: !!bookId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useEpisodes(bookId: string) {
  return useQuery({
    queryKey: ["drama", "episodes", bookId],
    queryFn: () => fetchJson<Episode[]>(`${API_BASE}/allepisode/${bookId}`),
    enabled: !!bookId,
    staleTime: 1000 * 60 * 5,
  });
}
