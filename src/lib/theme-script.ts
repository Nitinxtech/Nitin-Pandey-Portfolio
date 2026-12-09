/**
 * Inline script that sets `data-theme` before first paint, so there is no
 * flash of the wrong theme. Allow-listed in the CSP via a per-request nonce
 * (see `src/proxy.ts`), which is passed to this script's `nonce` attribute
 * in `app/layout.tsx`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`;
