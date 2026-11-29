"use client";

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { useLanguage } from "@/hooks/useLanguage";

export interface ShortMaxDrama {
  shortPlayId: number;
  title: string;
  cover: string;
  totalEpisodes: number;
  label?: string;
  collectNum?: number;
  playNum?: number;
  summary?: string;
}

export interface ShortMaxSearchResult {
  shortPlayId: number;
  shortPlayCode: number;
  title: string;
  cover: string;
  genre: string[];
}

interface ShortMaxResponse {
  success: boolean;
  data: ShortMaxDrama[];
  total?: number;
}

interface ShortMaxForYouResponse {
  success: boolean;
  data: ShortMaxDrama[];
  page: number;
  isEnd: boolean;
  total?: number;
}

interface ShortMaxSearchResponse {
  success: boolean;
  data: ShortMaxSearchResult[];
  total?: number;
}

interface ShortMaxDetailResponse {
  success: boolean;
  shortPlayId: number;
  shortPlayCode: number;
  title: string;
  cover: string;
  description: string;
  labels: string[];
  totalEpisodes: number;
  updateEpisode: number;
  lockBegin: number;
  collectNum: number;
}

interface ShortMaxEpisodeResponse {
  success: boolean;
  shortPlayId: number;
  shortPlayName: string;
  totalEpisodes: number;
  episode: {
    episodeNum: number;
    id: number;
    duration: number;
    locked: boolean;
    cover: string;
    videoUrl: {
      video_480?: string;
      video_720?: string;
      video_1080?: string;
    };
  };
}

export function useShortMaxRekomendasi() {
  const { language } = useLanguage();

  return useQuery<ShortMaxResponse>({
    queryKey: ["shortmax", "rekomendasi", language],
    queryFn: () => fetchJson<ShortMaxResponse>(`/api/shortmax/rekomendasi?lang=${language}`),
    staleTime: 5 * 60 * 1000,
  });
}

export function useShortMaxLatest() {
  const { language } = useLanguage();

  return useQuery<ShortMaxResponse>({
    queryKey: ["shortmax", "latest", language],
    queryFn: () => fetchJson<ShortMaxResponse>(`/api/shortmax/latest?lang=${language}`),
    staleTime: 5 * 60 * 1000,
  });
}

export function useInfiniteShortMaxDramas() {
  const { language } = useLanguage();

  return useInfiniteQuery<ShortMaxForYouResponse>({
    queryKey: ["shortmax", "foryou", "infinite", language],
    queryFn: ({ pageParam = 1 }) =>
      fetchJson<ShortMaxForYouResponse>(`/api/shortmax/foryou?page=${pageParam}&lang=${language}`),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.isEnd || allPages.length >= 100) return undefined;
      return allPages.length + 1;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useShortMaxSearch(query: string) {
  const { language } = useLanguage();

  return useQuery<ShortMaxSearchResponse>({
    queryKey: ["shortmax", "search", query, language],
    queryFn: () => fetchJson<ShortMaxSearchResponse>(`/api/shortmax/search?query=${encodeURIComponent(query)}&lang=${language}`),
    enabled: query.length > 0,
    staleTime: 2 * 60 * 1000,
  });
}

export function useShortMaxDetail(shortPlayId: string) {
  const { language } = useLanguage();

  return useQuery<ShortMaxDetailResponse>({
    queryKey: ["shortmax", "detail", shortPlayId, language],
    queryFn: () => fetchJson<ShortMaxDetailResponse>(`/api/shortmax/detail?shortPlayId=${shortPlayId}&lang=${language}`),
    enabled: !!shortPlayId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useShortMaxEpisode(shortPlayId: string, episodeNumber: number) {
  const { language } = useLanguage();

  return useQuery<ShortMaxEpisodeResponse>({
    queryKey: ["shortmax", "episode", shortPlayId, episodeNumber, language],
    queryFn: () => fetchJson<ShortMaxEpisodeResponse>(
      `/api/shortmax/episode?shortPlayId=${shortPlayId}&episodeNumber=${episodeNumber}&lang=${language}`
    ),
    enabled: !!shortPlayId && episodeNumber > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export type { ShortMaxResponse, ShortMaxForYouResponse, ShortMaxSearchResponse, ShortMaxDetailResponse, ShortMaxEpisodeResponse };

