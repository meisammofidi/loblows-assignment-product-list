/** Pure offset pagination over an in-memory list. */
export function paginate<T>(
  items: readonly T[],
  offset: number,
  limit: number,
): { items: T[]; total: number; nextOffset: number | null } {
  const page = items.slice(offset, offset + limit);
  const end = offset + page.length;
  return {
    items: page,
    total: items.length,
    nextOffset: end < items.length ? end : null,
  };
}

/** Keeps the first occurrence of each id, preserving order. */
export function dedupeById<T extends { id: number }>(items: readonly T[]): T[] {
  const seen = new Map<number, T>();
  for (const item of items) {
    if (!seen.has(item.id)) seen.set(item.id, item);
  }
  return [...seen.values()];
}
