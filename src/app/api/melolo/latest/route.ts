import { type NextRequest } from "next/server";
import { encryptedResponse, safeJson, getRequestLanguage } from "@/lib/api-utils";
import { extractMeloloBooks } from "../utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const lang = getRequestLanguage(request);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.sansekai.my.id/api";
    let response = await fetch(`${baseUrl}/melolo/get-latest?lang=${lang}`, { cache: "no-store" });

    if (!response.ok && response.status === 404) {
      response = await fetch(`${baseUrl}/melolo/latest?lang=${lang}`, { cache: "no-store" });
    }

    if (!response.ok) {
      return encryptedResponse({ books: [], code: response.status });
    }

    const json = await safeJson<any>(response);
    const books = extractMeloloBooks(json?.data);

    return encryptedResponse({
      books,
      code: json?.code ?? 0,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Melolo Latest Error:", message);
    return encryptedResponse({ books: [], error: message }, 500);
  }
}
