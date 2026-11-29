import { type NextRequest } from "next/server";
import { encryptedResponse, safeJson, getRequestLanguage } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const bookId = searchParams.get("bookId") || searchParams.get("book_id");
  const lang = getRequestLanguage(request);

  if (!bookId) {
    return encryptedResponse({ error: "Missing bookId" }, 400);
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";
    const response = await fetch(`${baseUrl}/melolo/detail?book_id=${encodeURIComponent(bookId)}&lang=${lang}`, { cache: 'no-store' });
    
    if (!response.ok) {
      return encryptedResponse({ error: "Failed to fetch detail data" }, response.status);
    }

    const json = await safeJson<any>(response);

    // Normalize response to ensure both new (book_info + video_list) and legacy (video_data) shapes exist
    if (json?.data) {
      const bookInfo = json.data.book_info || {};
      const videoData = json.data.video_data || {};
      const videoList = json.data.video_list || videoData.video_list || [];

      const seriesTitle = bookInfo.book_name || videoData.series_title || "";
      const seriesCover = bookInfo.thumb_url || videoData.series_cover || "";
      const seriesIntro = bookInfo.abstract || videoData.series_intro || "";
      const episodeCnt = Number(bookInfo.episode_cnt ?? videoData.episode_cnt ?? videoList.length ?? 0);

      // Populate video_data for legacy consumers
      json.data.video_data = {
        ...videoData,
        series_id_str: String(bookInfo.book_id || videoData.series_id_str || bookId),
        series_title: seriesTitle,
        series_cover: seriesCover,
        series_intro: seriesIntro,
        episode_cnt: episodeCnt,
        video_list: videoList,
      };

      // Populate book_info
      json.data.book_info = {
        ...bookInfo,
        book_id: String(bookInfo.book_id || videoData.series_id_str || bookId),
        book_name: seriesTitle,
        thumb_url: seriesCover,
        abstract: seriesIntro,
        episode_cnt: episodeCnt,
      };

      // Ensure video_list is directly accessible
      json.data.video_list = videoList;
    }

    return encryptedResponse(json);
  } catch (error) {
    console.error("Error fetching Melolo detail:", error);
    return encryptedResponse({ error: "Failed to fetch data" }, 500);
  }
}
