import { NextRequest } from "next/server";
import { encryptedResponse, getRequestLanguage } from "@/lib/api-utils";

const UPSTREAM_API = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";

export async function GET(req: NextRequest) {
  try {
    const bookId = req.nextUrl.searchParams.get("bookId");
    const lang = getRequestLanguage(req);

    if (!bookId) {
      return encryptedResponse({ status: 400, message: "bookId is required", data: null }, 400);
    }

    const res = await fetch(`${UPSTREAM_API}/goodshort/get-allepisode?bookId=${bookId}&lang=${lang}`, {
      cache: "no-store",
      headers: {
        "User-Agent": "okhttp/4.12.0",
      },
    });

    if (!res.ok) {
      return encryptedResponse(
        { status: res.status, message: `Failed to fetch goodshort allepisode: ${res.status}`, data: null },
        res.status
      );
    }

    const data = await res.json();
    return encryptedResponse(data);
  } catch (error) {
    console.error("GoodShort allepisode fetch error:", error);
    return encryptedResponse(
      { status: 500, message: "Failed to fetch episodes from GoodShort", data: null },
      500
    );
  }
}
