const STOPWORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "dengan",
  "pada",
  "atau",
  "itu",
  "ini",
  "sang",
  "si",
  "the",
  "of",
  "and",
  "in",
  "to",
  "a",
  "an",
  "is",
  "my",
]);

export function normalizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/**
 * Extract prioritized fallback keywords when an exact multi-word query
 * returns zero results from an upstream provider.
 */
export function getFallbackKeywords(query: string): string[] {
  const words = normalizeSearchQuery(query)
    .split(" ")
    .filter((w) => w.length >= 2);
  if (words.length <= 1) return [];

  const meaningful = words.filter((w) => !STOPWORDS.has(w.toLowerCase()));
  const pool = meaningful.length > 0 ? meaningful : words;

  // Prefer longest (most specific) words first, up to 2 fallback queries
  const unique = Array.from(new Set(pool));
  unique.sort((a, b) => b.length - a.length);
  return unique.slice(0, 2);
}

/**
 * Rank search items so items matching the full phrase or all words in the query
 * appear first, followed by partial word matches.
 */
export function rankSearchResults<T>(
  items: T[],
  query: string,
  getText: (item: T) => string
): T[] {
  const normalized = normalizeSearchQuery(query).toLowerCase();
  const words = normalized.split(" ").filter((w) => w.length > 0);
  if (words.length <= 1 || items.length <= 1) return items;

  const scored = items.map((item, idx) => {
    const text = getText(item).toLowerCase();
    let score = 0;
    if (text.includes(normalized)) score += 100;
    let matchedWords = 0;
    for (const w of words) {
      if (text.includes(w)) matchedWords++;
    }
    score += matchedWords * 10;
    if (matchedWords === words.length) score += 30;
    return { item, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.map((s) => s.item);
}

/**
 * Runs primary search; if it returns empty and the query has multiple words,
 * tries fallback keywords sequentially and ranks merged deduplicated results.
 */
export async function searchWithMultiWordFallback<T>(
  rawQuery: string,
  fetchItems: (q: string) => Promise<T[]>,
  getId: (item: T) => string,
  getText: (item: T) => string
): Promise<T[]> {
  const cleanQuery = normalizeSearchQuery(rawQuery);
  if (!cleanQuery) return [];

  const primary = await fetchItems(cleanQuery);
  if (primary.length > 0) {
    return rankSearchResults(primary, cleanQuery, getText);
  }

  const fallbacks = getFallbackKeywords(cleanQuery);
  if (fallbacks.length === 0) return [];

  const merged: T[] = [];
  const seen = new Set<string>();

  for (const kw of fallbacks) {
    try {
      const items = await fetchItems(kw);
      for (const item of items) {
        const id = getId(item);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        merged.push(item);
      }
      if (merged.length >= 10) break;
    } catch {
      // Continue to next fallback keyword
    }
  }

  return rankSearchResults(merged, cleanQuery, getText);
}
