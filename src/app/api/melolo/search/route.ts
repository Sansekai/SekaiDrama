import { type NextRequest } from "next/server";
import { encryptedResponse, safeJson } from "@/lib/api-utils";
import { extractMeloloBooks } from "../utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("query");

  if (!query) {
    return encryptedResponse({ error: "Query parameter is required" }, 400);
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";
    const response = await fetch(`${baseUrl}/melolo/search?query=${encodeURIComponent(query)}`, { cache: 'no-store' });
    
    if (!response.ok) {
      return encryptedResponse({ error: "Failed to search" }, response.status);
    }

    const json = await safeJson<any>(response);

    if (json?.data) {
      const books = extractMeloloBooks(json.data);
      json.data.books = books;
      // Also provide search_data for backwards compatibility
      json.data.search_data = [{ books }];
    }

    return encryptedResponse(json);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Melolo Search Error:", message);
    return encryptedResponse({ error: message }, 500);
  }
}
