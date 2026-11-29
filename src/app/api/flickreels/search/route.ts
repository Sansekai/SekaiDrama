import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { optimizeCover } from "@/lib/image-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { NextRequest } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/flickreels";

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
        const items = Array.isArray(data?.data) ? data.data : [];
        return items
          .filter((item: any) => item && item.playlet_id)
          .map((item: any) => ({
            playletId: item.playlet_id,
            title: item.title || "",
            cover: optimizeCover(item.cover),
            totalEpisodes: item.upload_num || 0,
            tags: (item.tag_list || []).map((t: any) => t.tag_name),
            description: item.introduce || "",
          }));
      },
      (item) => String(item.playletId || ""),
      (item) => `${item.title || ""} ${item.description || ""} ${(item.tags || []).join(" ")}`
    );

    return encryptedResponse({
      success: true,
      data: results,
      total: results.length,
    });
  } catch (error) {
    console.error("FlickReels Search Error:", error);
    return encryptedResponse({ success: true, data: [], total: 0 });
  }
}
