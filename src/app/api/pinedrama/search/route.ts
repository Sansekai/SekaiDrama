import { NextRequest } from "next/server";
import { encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";

const UPSTREAM_API = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";

export async function GET(req: NextRequest) {
  try {
    const query = normalizeSearchQuery(req.nextUrl.searchParams.get("query") || "");
    const lang = getRequestLanguage(req);

    if (!query) {
      return encryptedResponse({ results: [] });
    }

    let lastEnvelope: any = {};
    const results = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const res = await fetch(
          `${UPSTREAM_API}/pinedrama/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          {
            cache: "no-store",
            headers: {
              "User-Agent": "okhttp/4.12.0",
            },
          }
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch pinedrama search: ${res.status}`);
        }

        const data = await res.json();
        lastEnvelope = data || {};
        return Array.isArray(data?.results)
          ? data.results.filter((item: any) => item && item.collection_id)
          : [];
      },
      (item) => String(item.collection_id || ""),
      (item) => `${item.title || ""} ${item.description || ""} ${(item.tags || []).join(" ")}`
    );

    return encryptedResponse({
      ...lastEnvelope,
      results,
    });
  } catch (error) {
    console.error("PineDrama search fetch error:", error);
    return encryptedResponse(
      { status: 500, message: "Failed to search PineDrama", data: null },
      500
    );
  }
}
