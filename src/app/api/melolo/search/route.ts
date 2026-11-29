import { type NextRequest } from "next/server";
import { encryptedResponse, safeJson, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";
import { extractMeloloBooks } from "../utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = normalizeSearchQuery(searchParams.get("query") || "");
  const lang = getRequestLanguage(request);

  if (!query) {
    return encryptedResponse({ error: "Query parameter is required" }, 400);
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";
    let lastJson: any = { code: 0, data: {} };

    const books = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const response = await fetch(
          `${baseUrl}/melolo/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          { cache: "no-store" }
        );
        if (!response.ok) {
          throw new Error(`Failed to search: ${response.status}`);
        }
        const json = await safeJson<any>(response);
        lastJson = json || {};
        return extractMeloloBooks(json?.data);
      },
      (item) => String(item.book_id || ""),
      (item) => `${item.book_name || ""} ${item.abstract || ""} ${(item.tags || []).join(" ")}`
    );

    return encryptedResponse({
      ...lastJson,
      data: {
        ...(lastJson?.data || {}),
        books,
        search_data: [{ books }],
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Melolo Search Error:", message);
    return encryptedResponse({ error: message }, 500);
  }
}
