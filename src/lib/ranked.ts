/** Ranked selection: array order = preference order (index 0 = 1st choice). */
export function toggleRanked(list: string[], id: string, max: number): { next: string[]; limited: boolean } {
  if (list.includes(id)) return { next: list.filter((x) => x !== id), limited: false };
  if (list.length >= max) return { next: list, limited: true };
  return { next: [...list, id], limited: false };
}

export function swapFirstTwo(list: string[]): string[] {
  if (list.length < 2) return list;
  const [a, b, ...rest] = list;
  return [b!, a!, ...rest];
}

export const rankOf = (list: string[], id: string) => list.indexOf(id) + 1; // 0 = not selected

/** Put id at a given rank (1-based), keeping the others in order and the list within max. */
export function placeAt(list: string[], id: string, rank: number, max: number): string[] {
  const rest = list.filter((x) => x !== id);
  const at = Math.min(Math.max(rank - 1, 0), rest.length);
  return [...rest.slice(0, at), id, ...rest.slice(at)].slice(0, max);
}
