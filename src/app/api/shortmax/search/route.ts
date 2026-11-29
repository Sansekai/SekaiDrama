import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { optimizeCover } from "@/lib/image-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { NextRequest } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/shortmax";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = normalizeSearchQuery(searchParams.get("query") || "");
    const lang = getRequestLanguage(request);

    if (!query) {
      return encryptedResponse({ success: true, data: [], total: 0 });
    }

    const results = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const response = await fetch(
          `${UPSTREAM_API}/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          { cache: "no-store" }
        );
        if (!response.ok) return [];
        const data = await safeJson<any>(response);
        return (data.results || [])
          .filter((item: any) => item && item.shortPlayId)
          .map((item: any) => ({
            shortPlayId: item.shortPlayId,
            shortPlayCode: item.shortPlayCode,
            title: (item.name || "").replace(/<\/?em>/g, ""),
            cover: optimizeCover(item.cover),
            genre: (item.genre || []).map((g: string) => g.replace(/<\/?em>/g, "")),
          }));
      },
      (item) => String(item.shortPlayId || ""),
      (item) => `${item.title || ""} ${(item.genre || []).join(" ")}`
    );

    return encryptedResponse({
      success: true,
      data: results,
      total: results.length,
    });
  } catch (error) {
    console.error("ShortMax Search Error:", error);
    return encryptedResponse({ success: true, data: [], total: 0 });
  }
}
