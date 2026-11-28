import { encryptedResponse } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";

const UPSTREAM_API = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = normalizeSearchQuery(searchParams.get("query") || "");
    const page = searchParams.get("page") || "1";

    if (!query) {
      return encryptedResponse({ code: 200, msg: "ok", total: 0, rows: [] });
    }

    let lastMeta: any = { code: 200, msg: "ok" };
    const rows = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const res = await fetch(
          `${UPSTREAM_API}/dramanova/search?query=${encodeURIComponent(q)}&page=${encodeURIComponent(page)}`,
          {
            cache: "no-store",
            headers: {
              "User-Agent": "okhttp/4.12.0",
            },
          }
        );
        if (!res.ok) {
          throw new Error(`Failed to fetch search: ${res.status}`);
        }
        const data = await res.json();
        lastMeta = { code: data.code ?? 200, msg: data.msg ?? "ok" };
        return Array.isArray(data.rows) ? data.rows.filter((item: any) => item && item.dramaId) : [];
      },
      (item) => String(item.dramaId || ""),
      (item) => `${item.title || ""} ${item.description || ""} ${(item.categoryNames || []).join(" ")}`
    );

    return encryptedResponse({
      ...lastMeta,
      total: rows.length,
      rows,
    });
  } catch (error) {
    console.error("DramaNova search fetch error:", error);
    return encryptedResponse(
      { code: 500, msg: "Failed to fetch search from DramaNova", total: 0, rows: [] },
      500
    );
  }
}
