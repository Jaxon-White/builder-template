// Shared by lib/my-places.ts (browser) and the root layout (server), so kept free of React hooks.

/** Where a leader's own places are kept in the browser (spec 010). */
export const MY_PLACES_KEY = "resource-navigator.my-places.v1";

/** "1" when the leader turned on the phone-checked Provo starter list (decision 009). */
export const USE_PROVO_KEY = "resource-navigator.use-provo.v1";

/**
 * Set on <html> when the server's version of a finder page is exactly right for this device:
 * the Provo starter is on and the leader has no places of their own. Otherwise CSS hides the
 * server version until React shows the leader's list (or the Find places start).
 */
export const SHARED_ONLY_ATTR = "data-shared-only";

/** Runs in <head> before the page paints, so the wrong list never flashes up first. */
export const SHARED_ONLY_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(MY_PLACES_KEY)})||"[]");if(localStorage.getItem(${JSON.stringify(USE_PROVO_KEY)})==="1"&&!(Array.isArray(p)&&p.length))document.documentElement.setAttribute(${JSON.stringify(SHARED_ONLY_ATTR)},"")}catch(e){}`;
