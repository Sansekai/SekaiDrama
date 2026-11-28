import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import type { GoodShortRankListResponse, GoodShortForYouResponse, GoodShortItem } from "@/types/goodshort";
import { fetchJson } from "@/lib/fetcher";

// Helper: Extract items from the rank list response (data -> records[0] -> items)
function extractRankItems(data: GoodShortRankListResponse): GoodShortItem[] {
  if (!data?.data?.records?.[0]?.items) return [];
  return data.data.records[0].items;
}

// Fetch "Terbaru" (Latest)
export function useGoodShortLatest() {
  return useQuery({
    queryKey: ["goodshort", "latest"],
    queryFn: async () => {
      const data = await fetchJson<GoodShortRankListResponse>("/api/goodshort/latest");
      return extractRankItems(data);
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch "Trending"
export function useGoodShortTrending() {
  return useQuery({
    queryKey: ["goodshort", "trending"],
    queryFn: async () => {
      const data = await fetchJson<GoodShortRankListResponse>("/api/goodshort/trending");
      return extractRankItems(data);
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch "Lainnya" with infinite scroll (max 50 pages)
export function useInfiniteGoodShortForYou() {
  return useInfiniteQuery({
    queryKey: ["goodshort", "foryou"],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      return fetchJson<GoodShortForYouResponse>(`/api/goodshort/foryou?page=${pageParam}`);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage?.data?.records || lastPage.data.records.length === 0 || allPages.length >= 50) {
        return undefined;
      }
      if (lastPage.data.current < lastPage.data.pages) {
        return allPages.length + 1;
      }
      return undefined;
    },
  });
}

// Fetch Search
export function useGoodShortSearch(query: string) {
  return useQuery({
    queryKey: ["goodshort", "search", query],
    queryFn: async () => {
      if (!query) return [];
      const data = await fetchJson<any>(`/api/goodshort/search?query=${encodeURIComponent(query)}`);
      return data?.data?.searchResult?.records || [];
    },
    enabled: !!query,
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch Detail
export function useGoodShortDetail(bookId: string) {
  return useQuery({
    queryKey: ["goodshort", "detail", bookId],
    queryFn: async () => {
      if (!bookId) throw new Error("Book ID tidak diberikan");
      const data = await fetchJson<any>(`/api/goodshort/detail?bookId=${encodeURIComponent(bookId)}`);
      return data?.data;
    },
    enabled: !!bookId,
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch All Episodes (for watch page)
export function useGoodShortEpisodes(bookId: string) {
  return useQuery({
    queryKey: ["goodshort", "allepisode", bookId],
    queryFn: async () => {
      if (!bookId) throw new Error("Book ID tidak diberikan");
      const data = await fetchJson<any>(`/api/goodshort/allepisode?bookId=${encodeURIComponent(bookId)}`);
      return data?.data;
    },
    enabled: !!bookId,
    staleTime: 5 * 60 * 1000,
  });
}
