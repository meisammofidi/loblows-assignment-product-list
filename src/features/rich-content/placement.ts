import type { RichContentSlot } from "./types";

/** Pure: returns the slots with one slot moved to `afterRow` (others unchanged). */
export function withSlotRow(
  slots: readonly RichContentSlot[],
  slotId: string,
  afterRow: number | null,
): readonly RichContentSlot[] {
  if (afterRow === null) return slots;
  return slots.map((slot) => (slot.id === slotId ? { ...slot, afterRow } : slot));
}

/** Pure: the configured default row of a slot, or null if it isn't configured. */
export function getSlotRow(slots: readonly RichContentSlot[], slotId: string): number | null {
  return slots.find((slot) => slot.id === slotId)?.afterRow ?? null;
}
