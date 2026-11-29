import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { NextRequest } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/netshort";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = normalizeSearchQuery(searchParams.get("query") || "");
    const lang = getRequestLanguage(request);

    if (!query) {
      return encryptedResponse({ success: true, data: [] });
    }

    const normalizedResults = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const response = await fetch(
          `${UPSTREAM_API}/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          { cache: "no-store" }
        );
        if (!response.ok) return [];
        const data = await safeJson<any>(response);
        const results = data.searchCodeSearchResult || [];
        return results
          .filter((item: any) => item && item.shortPlayId)
          .map((item: any) => ({
            shortPlayId: item.shortPlayId,
            shortPlayLibraryId: item.shortPlayLibraryId,
            title: (item.shortPlayName || "").replace(/<\/?em>/g, ""),
            cover: item.shortPlayCover,
            labels: item.labelNameList || [],
            heatScore: item.formatHeatScore || "",
            description: item.shotIntroduce,
          }));
      },
      (item) => String(item.shortPlayId || ""),
      (item) => `${item.title || ""} ${item.description || ""} ${(item.labels || []).join(" ")}`
    );

    return encryptedResponse({
      success: true,
      data: normalizedResults,
    });
  } catch (error) {
    console.error("NetShort Search Error:", error);
    return encryptedResponse({ success: true, data: [] });
  }
}
