import type { RichContentSlot } from "./types";

/**
 * Locally defined rich content for the product grid.
 * Change `afterRow` to move a block. The grid rendering code doesn't change.
 */
export const richContentConfig: readonly RichContentSlot[] = [
  {
    id: "holiday-sale",
    type: "promoBanner",
    afterRow: 2,
    props: {
      eyebrow: "Limited time",
      title: "Holiday Sale: up to 40% off",
      body: "Free shipping on orders over $50.",
      ctaLabel: "Shop the sale",
    },
  },
];

/**
 * Grid setting that lets the user move one slot ("Banner after row" in the
 * toolbar). The slot's `afterRow` above is the default; the user's choice is
 * kept in the URL as ?bannerRow=.
 */
export const bannerPlacementSetting = {
  slotId: "holiday-sale",
  rowOptions: [1, 2, 3, 4],
} as const;
