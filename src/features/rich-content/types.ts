import type { PromoBannerProps } from "./PromoBanner";

/**
 * Every rich content type and the props its component takes.
 * Adding a type = one entry here + one in the registry + config lines.
 */
export interface RichContentPropsMap {
  promoBanner: PromoBannerProps;
}

export type RichContentType = keyof RichContentPropsMap;

/** One configured insertion. `afterRow` counts grid rows, so it adapts to the column count. */
export type RichContentSlot = {
  [T in RichContentType]: {
    id: string;
    type: T;
    afterRow: number;
    props: RichContentPropsMap[T];
  };
}[RichContentType];
