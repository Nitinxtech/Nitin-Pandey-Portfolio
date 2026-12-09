"use client";

import { useCallback, useEffect, useState } from "react";
import { site } from "@/data/content";

/** One shared check per page load, however many components ask. */
let resumeCheck: Promise<boolean> | null = null;
function checkResume(): Promise<boolean> {
  // Known at build time (see next.config.ts); skips the request when the file was not shipped.
  if (process.env.NEXT_PUBLIC_HAS_RESUME !== "1") return Promise.resolve(false);
  resumeCheck ??= fetch(site.resumePath, { method: "HEAD" })
    .then((res) => res.ok && (res.headers.get("content-type") ?? "").includes("pdf"))
    .catch(() => false);
  return resumeCheck;
}

/**
 * Checks (once, client side) whether the resume PDF has been added to
 * `public/`. Until it exists the UI shows a friendly "not available yet"
 * state instead of a broken download link.
 */
export function useResume() {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void checkResume().then((ok) => {
      if (!cancelled) setAvailable(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const download = useCallback(() => {
    const link = document.createElement("a");
    link.href = site.resumePath;
    link.download = "Nitin-Pandey-Resume.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  return { available, download };
}
