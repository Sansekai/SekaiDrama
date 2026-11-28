export function extractMeloloBooks(data: any): any[] {
  if (!data) return [];
  const books: any[] = [];

  // Structure 1: data.cells (array) -> cell_data -> books
  if (Array.isArray(data.cells)) {
    data.cells.forEach((cell: any) => {
      if (Array.isArray(cell?.cell_data)) {
        cell.cell_data.forEach((section: any) => {
          if (Array.isArray(section?.books)) {
            books.push(...section.books);
          }
        });
      }
    });
  }

  // Structure 2: data.cell (object) -> cell_data -> books
  if (data.cell && Array.isArray(data.cell.cell_data)) {
    data.cell.cell_data.forEach((section: any) => {
      if (Array.isArray(section?.books)) {
        books.push(...section.books);
      }
    });
  }

  // Structure 3: direct data.books (array)
  if (Array.isArray(data.books)) {
    books.push(...data.books);
  }

  // Deduplicate and normalize books by book_id
  const seen = new Set<string>();
  const normalized: any[] = [];

  for (const b of books) {
    if (!b || !b.book_id) continue;
    const id = String(b.book_id);
    if (seen.has(id)) continue;
    seen.add(id);

    const episodeCount = Number(b.episode_cnt ?? b.serial_count ?? 0);

    normalized.push({
      ...b,
      book_id: id,
      book_name: b.book_name || b.title || "",
      thumb_url: b.thumb_url || b.cover || "",
      episode_cnt: episodeCount,
      serial_count: episodeCount,
    });
  }

  return normalized;
}
