import { NextRequest, NextResponse } from "next/server";
import { encryptedResponse, safeJson, getRequestLanguage } from "@/lib/api-utils";
import { normalizeSearchQuery, searchWithMultiWordFallback } from "@/lib/search-utils";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = normalizeSearchQuery(searchParams.get("query") || "");
  const lang = getRequestLanguage(request);

  if (!query) {
    return NextResponse.json({ error: "Query parameter is required" }, { status: 400 });
  }

  try {
    let lastMeta: any = { code: 0, message: "ok" };
    const items = await searchWithMultiWordFallback<any>(
      query,
      async (q) => {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api"}/freereels/search?query=${encodeURIComponent(q)}&lang=${lang}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error(`Upstream API failed with status ${res.status}`);
        }

        const data = await safeJson<any>(res);
        lastMeta = { code: data?.code ?? 0, message: data?.message ?? "ok" };
        const rawItems = data?.data?.items;
        return Array.isArray(rawItems) ? rawItems.filter((item: any) => item && (item.id || item.key)) : [];
      },
      (item) => String(item.id || item.key || ""),
      (item) => `${item.name || item.title || ""} ${item.desc || ""} ${(item.content_tags || []).join(" ")}`
    );

    return encryptedResponse({
      ...lastMeta,
      data: {
        items,
      },
    });
  } catch (error) {
    console.error("Error fetching FreeReels search:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
