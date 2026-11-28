import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import type {
  DramaNovaListResponse,
  DramaNovaPagedResponse,
  DramaNovaDetailResponse,
  DramaNovaVideoOuterResponse,
} from "@/types/dramanova";
import { fetchJson } from "@/lib/fetcher";

// Fetch Drama 18+
export function useDramaNovaDrama18() {
  return useQuery({
    queryKey: ["dramanova", "drama18"],
    queryFn: async () => {
      const data = await fetchJson<DramaNovaListResponse>("/api/dramanova/drama18");
      const items = data.data?.flatMap((category) => category.recommendModules) || [];
      const seen = new Set();
      return items.filter((item) => {
        if (seen.has(item.dramaId)) return false;
        seen.add(item.dramaId);
        return true;
      });
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch Komik
export function useDramaNovaKomik() {
  return useQuery({
    queryKey: ["dramanova", "komik"],
    queryFn: async () => {
      const data = await fetchJson<DramaNovaPagedResponse>("/api/dramanova/komik");
      return data.rows || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch Lainnya (Home Infinite Scroll)
export function useInfiniteDramaNovaHome() {
  return useInfiniteQuery({
    queryKey: ["dramanova", "home"],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      return fetchJson<DramaNovaPagedResponse>(`/api/dramanova/home?page=${pageParam}`);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.rows || lastPage.rows.length === 0 || allPages.length >= 100) return undefined;
      return allPages.length + 1;
    },
  });
}

// Fetch Search
export function useDramaNovaSearch(query: string) {
  return useQuery({
    queryKey: ["dramanova", "search", query],
    queryFn: async () => {
      if (!query) return [];
      const data = await fetchJson<DramaNovaPagedResponse>(
        `/api/dramanova/search?query=${encodeURIComponent(query)}`
      );
      return data.rows || [];
    },
    enabled: !!query,
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch Detail
export function useDramaNovaDetail(dramaId: string) {
  return useQuery({
    queryKey: ["dramanova", "detail", dramaId],
    queryFn: async () => {
      if (!dramaId) throw new Error("ID Drama tidak diberikan");
      const responseBody = await fetchJson<DramaNovaDetailResponse>(
        `/api/dramanova/detail?dramaId=${encodeURIComponent(dramaId)}`
      );
      return responseBody.data;
    },
    enabled: !!dramaId,
    staleTime: 5 * 60 * 1000,
  });
}

// Fetch Video
export function useDramaNovaVideo(fileId: string) {
  return useQuery({
    queryKey: ["dramanova", "video", fileId],
    queryFn: async () => {
      if (!fileId) throw new Error("File ID tidak diberikan");
      const responseBody = await fetchJson<DramaNovaVideoOuterResponse>(
        `/api/dramanova/getvideo?fileId=${encodeURIComponent(fileId)}`
      );
      return responseBody.Result;
    },
    enabled: !!fileId,
    staleTime: 5 * 60 * 1000,
  });
}
