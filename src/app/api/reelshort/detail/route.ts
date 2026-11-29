import { safeJson, encryptedResponse, getRequestLanguage } from "@/lib/api-utils";
import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api") + "/reelshort";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const bookId = searchParams.get("bookId");
    const lang = getRequestLanguage(request);

    if (!bookId) {
      return encryptedResponse(
        { error: "bookId is required" },
        400
      );
    }

    const response = await fetch(
      `${UPSTREAM_API}/details?bookId=${encodeURIComponent(bookId)}&lang=${lang}`,
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return encryptedResponse(
        { error: "Failed to fetch detail" },
        response.status
      );
    }

    const data = await safeJson(response);
    return encryptedResponse(data);
  } catch (error) {
    console.error("ReelShort Detail Error:", error);
    return encryptedResponse(
      { error: "Internal Server Error" },
      500
    );
  }
}

