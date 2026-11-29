import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/dramabox";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = normalizeSearchQuery(searchParams.get("query") || "");
  const lang = getRequestLanguage(request);

  if (!query) {
    return encryptedResponse([]);
  }

  try {
    const results = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const response = await fetch(
          `${UPSTREAM_API}/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          { cache: "no-store" }
        );
        if (!response.ok) {
          throw new Error(`Upstream failed: ${response.status}`);
        }
        const data = await safeJson<any>(response);
        return Array.isArray(data) ? data.filter((item: any) => item && item.bookId) : [];
      },
      (item) => String(item.bookId || ""),
      (item) => `${item.bookName || ""} ${item.protagonist || ""} ${item.introduction || ""} ${(item.tagNames || []).join(" ")}`
    );

    return encryptedResponse(results);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
