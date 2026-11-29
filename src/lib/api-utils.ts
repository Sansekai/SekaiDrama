import { NextResponse } from "next/server";
import { encryptPayload } from "@/lib/crypto";

export type SupportedLanguage = "id" | "en";

export function normalizeLanguage(lang?: string | null): SupportedLanguage {
  return lang === "en" ? "en" : "id";
}

export function getRequestLanguage(request: Request | { nextUrl: URL }): SupportedLanguage {
  const url = "nextUrl" in request ? request.nextUrl : new URL(request.url);
  return normalizeLanguage(url.searchParams.get("lang"));
}

export async function safeJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text || !text.trim()) {
    throw new Error(`Empty response from upstream: ${response.url}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("JSON Parse Error:", error);
    console.error("Raw Text (truncated):", text.substring(0, 200));
    throw new Error("Invalid JSON response from upstream");
  }
}

export function encryptedResponse(data: unknown, status = 200) {
  const envelope = encryptPayload(data);
  return NextResponse.json(envelope, { status });
}
