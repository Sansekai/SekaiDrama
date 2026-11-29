import { encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";

const UPSTREAM_API = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = normalizeSearchQuery(searchParams.get("query") || "");
    const lang = getRequestLanguage(request);

    if (!query) {
      return encryptedResponse({ data: { searchResult: { records: [] } } });
    }

    let lastEnvelope: any = {};
    const records = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const res = await fetch(
          `${UPSTREAM_API}/goodshort/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          {
            cache: "no-store",
            headers: {
              "User-Agent": "okhttp/4.12.0",
            },
          }
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch goodshort search: ${res.status}`);
        }

        const data = await res.json();
        lastEnvelope = data || {};
        const recs = data?.data?.searchResult?.records;
        return Array.isArray(recs) ? recs.filter((item: any) => item && item.bookId) : [];
      },
      (item) => String(item.bookId || ""),
      (item) => `${item.bookName || ""} ${item.introduction || ""} ${(item.labels || []).join(" ")}`
    );

    return encryptedResponse({
      ...lastEnvelope,
      data: {
        ...(lastEnvelope?.data || {}),
        searchResult: {
          ...(lastEnvelope?.data?.searchResult || {}),
          records,
        },
      },
    });
  } catch (error) {
    console.error("GoodShort search fetch error:", error);
    return encryptedResponse(
      { status: 500, message: "Failed to fetch search from GoodShort", data: null },
      500
    );
  }
}
