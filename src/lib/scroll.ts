/** Smoothly scrolls so the top of `#id` sits roughly mid-viewport, like a chapter turn. */
export function scrollToSection(id: string, options: { center?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rect = el.getBoundingClientRect();
  // The pinned horizontal stage should be reached exactly at its start.
  const center = options.center && el.dataset.layout !== "horizontal";
  const top = center
    ? rect.top + window.scrollY - window.innerHeight * 0.5
    : rect.top + window.scrollY;
  window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
}
