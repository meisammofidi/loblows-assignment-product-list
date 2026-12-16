"use client";

import { useEffect, useState } from "react";

/**
 * Reports whether an element is in (or near) the viewport.
 * Returns a callback ref, so it also works when the element mounts later.
 */
export function useInView<T extends Element>(rootMargin = "0px") {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin]);

  return { ref: setNode, inView };
}
