"use client";

import { useQuery, useInfiniteQuery, keepPreviousData } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { useLanguage } from "@/hooks/useLanguage";

// Interfaces based on Melolo JSON response
export interface MeloloBook {
  book_id: string;
  book_name: string;
  thumb_url: string;
  abstract?: string;
  author?: string;
  book_status?: string;
  status?: string;
  category_info?: string;
  category_schema?: string;
  stat_infos?: string[];
  tags?: string[];
  views?: string;
  serial_count?: number;
  episode_cnt?: number;
  episode_right_text?: string;
  followed_cnt?: number;
  series_play_cnt?: number;
  content_type?: number;
  duration?: number;
  series_status?: number;
  [key: string]: any;
}

export interface MeloloResponse {
  algo?: number;
  books: MeloloBook[];
  has_more?: boolean;
  next_offset?: number;
  code?: number;
  message?: string;
  [key: string]: any;
}

export interface MeloloSearchResponse {
  code: number;
  message?: string;
  data: {
    books?: MeloloBook[];
    search_data?: {
      books: MeloloBook[];
    }[];
    has_more?: boolean;
    next_offset?: number;
    total?: number;
    query_word?: string;
    [key: string]: any;
  };
}

export interface MeloloVideo {
  vid: string;
  vid_index: number;
  title: string;
  cover: string;
  episode_cover?: string;
  duration: number;
  digged_count?: number;
  comment_count?: number;
  series_id?: string;
  disable_play?: boolean;
  [key: string]: any;
}

export interface MeloloDetailResponse {
  code: number;
  message?: string;
  data: {
    book_info?: {
      book_id: string;
      book_name: string;
      thumb_url: string;
      abstract: string;
      episode_cnt: number;
      episode_right_text?: string;
      followed_cnt?: number;
      series_play_cnt?: number;
      category_schema?: string;
      content_type?: number;
      duration?: number;
      series_status?: number;
      [key: string]: any;
    };
    video_list?: MeloloVideo[];
    video_data?: {
      series_id_str: string;
      series_title: string;
      series_cover: string;
      series_intro: string;
      episode_cnt: number;
      video_list: MeloloVideo[];
      [key: string]: any;
    };
    [key: string]: any;
  };
}

export interface MeloloStreamQuality {
  definition?: string;
  resolution?: string;
  size?: number;
  codec?: string;
  streamUrl?: string;
  url?: string;
  backupUrl?: string;
  main_url?: string;
  quality?: string;
}

export interface MeloloStreamResponse {
  success?: boolean;
  code?: number;
  videoId?: string;
  videoDuration?: number;
  qualities?: MeloloStreamQuality[];
  streamUrl?: string;
  url?: string;
  backupUrl?: string;
  main_url?: string;
  definition?: string;
  resolution?: string;
  size?: number;
  encrypted?: boolean;
  decryptionKey?: string;
  data?: {
    main_url?: string;
    video_model?: string | any;
    qualities?: any[];
    [key: string]: any;
  };
  [key: string]: any;
}

export function useMeloloLatest() {
  const { language } = useLanguage();

  return useQuery<MeloloResponse>({
    queryKey: ["melolo", "latest", language],
    queryFn: () => fetchJson<MeloloResponse>(`/api/melolo/latest?lang=${language}`),
    staleTime: 5 * 60 * 1000,
  });
}

export function useMeloloTrending() {
  const { language } = useLanguage();

  return useQuery<MeloloResponse>({
    queryKey: ["melolo", "trending", language],
    queryFn: () => fetchJson<MeloloResponse>(`/api/melolo/trending?lang=${language}`),
    staleTime: 5 * 60 * 1000,
  });
}

export function useMeloloSearch(query: string) {
  const { language } = useLanguage();

  return useQuery<MeloloSearchResponse>({
    queryKey: ["melolo", "search", query, language],
    queryFn: () => fetchJson<MeloloSearchResponse>(`/api/melolo/search?query=${encodeURIComponent(query)}&lang=${language}`),
    enabled: !!query,
  });
}

export function useMeloloDetail(bookId: string) {
  const { language } = useLanguage();

  return useQuery<MeloloDetailResponse>({
    queryKey: ["melolo", "detail", bookId, language],
    queryFn: () => fetchJson<MeloloDetailResponse>(`/api/melolo/detail?bookId=${bookId}&lang=${language}`),
    enabled: !!bookId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useMeloloStream(videoId: string) {
  return useQuery<MeloloStreamResponse>({
    queryKey: ["melolo", "stream", videoId],
    queryFn: () => fetchJson<MeloloStreamResponse>(`/api/melolo/stream?videoId=${videoId}`),
    enabled: !!videoId,
    staleTime: 10 * 1000,
  });
}

// Infinite Scroll Hook for Melolo
export function useInfiniteMeloloDramas() {
  const { language } = useLanguage();

  return useInfiniteQuery<MeloloResponse>({
    queryKey: ["melolo", "foryou", "infinite", language],
    queryFn: ({ pageParam = 0 }) => fetchJson<MeloloResponse>(`/api/melolo/foryou?offset=${pageParam}&lang=${language}`),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.has_more && lastPage.next_offset !== undefined && lastPage.next_offset <= 100) {
        return lastPage.next_offset;
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000,
  });
}
