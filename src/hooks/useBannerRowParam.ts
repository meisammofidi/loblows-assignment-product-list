"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const BANNER_ROW_PARAM = "bannerRow";

/**
 * User-chosen banner row, kept in the URL (?bannerRow=3) so it survives a
 * reload and can be shared. It's a display setting, not part of the product
 * query, so changing it never refetches. replaceState keeps it out of the
 * Back history. Values outside `allowedRows` are ignored (null = use config).
 */
export function useBannerRowParam(allowedRows: readonly number[]) {
  const searchParams = useSearchParams();
  const raw = Number(searchParams.get(BANNER_ROW_PARAM));
  const bannerRow = allowedRows.includes(raw) ? raw : null;

  const setBannerRow = useCallback((row: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set(BANNER_ROW_PARAM, String(row));
    window.history.replaceState(null, "", `?${params}`);
  }, []);

  return [bannerRow, setBannerRow] as const;
}
