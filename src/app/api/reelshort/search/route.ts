import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { NextRequest } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/reelshort";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = normalizeSearchQuery(searchParams.get("query") || "");
    const page = searchParams.get("page") || "1";
    const lang = getRequestLanguage(request);

    if (!query) {
      return encryptedResponse({ success: true, data: [] });
    }

    const normalizedResults = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const response = await fetch(
          `${UPSTREAM_API}/search?query=${encodeURIComponent(q)}&page=${encodeURIComponent(page)}&lang=${lang}`,
          { cache: "no-store" }
        );
        if (!response.ok) return [];
        const data = await safeJson<any>(response);
        const results = data.results || [];
        return results
          .filter((item: any) => item && item.bookId)
          .map((item: any) => ({
            book_id: item.bookId,
            book_title: item.title || "",
            book_pic: item.cover || "",
            special_desc: item.description || "",
            chapter_count: item.chapterCount,
            theme: item.tag,
          }));
      },
      (item) => String(item.book_id || ""),
      (item) => `${item.book_title || ""} ${item.special_desc || ""} ${(item.theme || []).join(" ")}`
    );

    return encryptedResponse({ success: true, data: normalizedResults });
  } catch (error) {
    console.error("ReelShort Search Error:", error);
    return encryptedResponse({ success: false, data: [] });
  }
}
