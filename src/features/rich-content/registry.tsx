import type { ComponentType } from "react";
import { PromoBanner } from "./PromoBanner";
import type { RichContentPropsMap, RichContentSlot } from "./types";

/**
 * Maps each content type to its component. The mapped type makes TypeScript
 * fail if a type in RichContentPropsMap has no component here.
 */
const richContentRegistry: { [T in keyof RichContentPropsMap]: ComponentType<RichContentPropsMap[T]> } =
  {
    promoBanner: PromoBanner,
  };

/** Renders any configured slot by looking up its component. */
export function RichContent({ slot }: { slot: RichContentSlot }) {
  // `slot.type` and `slot.props` always match (see RichContentSlot), but
  // TypeScript can't link the two through the lookup, hence the cast.
  const Component = richContentRegistry[slot.type] as ComponentType<typeof slot.props>;
  return <Component {...slot.props} />;
}
