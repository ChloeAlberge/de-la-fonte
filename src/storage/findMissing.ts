export function findMissing<T extends { id: string }>(existing: T[], items: T[]): T[] {
  const ids = new Set(existing.map((item) => item.id));
  return items.filter((item) => !ids.has(item.id));
}
