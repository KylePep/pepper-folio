"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shareLink, type ShareResult } from "@/lib/share";

/** How long the "Link copied" / "Couldn't share" feedback stays visible. */
const FEEDBACK_MS = 2000;

/** Shares the portfolio's home page. `status` says whether the fallback copied the link or failed. */
export function useShare() {
  const [status, setStatus] = useState<Extract<ShareResult, "copied" | "failed"> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const share = useCallback(async () => {
    const result = await shareLink({
      title: "Kyle Peppersack",
      text: "Check out Kyle Peppersack's portfolio",
      url: `${window.location.origin}/`,
    });
    if (result === "copied" || result === "failed") {
      setStatus(result);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus(null), FEEDBACK_MS);
    }
  }, []);

  return { share, status };
}
