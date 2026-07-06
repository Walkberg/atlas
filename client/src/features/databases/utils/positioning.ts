import type { DatabaseRow } from "../types";

/**
 * Compute a position for a row inserted at `index` inside `rows`,
 * which is assumed to be already sorted ascending by `position`.
 *
 * We use fractional positioning so we never need to renumber siblings:
 *  - prepend:           prev.position - 1
 *  - append:            next... none -> last.position + 1
 *  - between two:       (prev.position + next.position) / 2
 *
 * Positions are floats in the DB (Prisma `Float`), so this is safe. If two
 * neighbours ever become too close to represent, we fall back to an integer gap.
 */
export function positionBetween(
  rows: DatabaseRow[],
  index: number,
): number {
  if (rows.length === 0) return 1;

  if (index <= 0) {
    return rows[0].position - 1;
  }
  if (index >= rows.length) {
    return rows[rows.length - 1].position + 1;
  }
  const lower = rows[index - 1].position;
  const upper = rows[index].position;
  const mid = (lower + upper) / 2;
  // Precision safety: neighbours collapsed to the same value.
  if (mid === lower || mid === upper) {
    return lower + 1;
  }
  return mid;
}
