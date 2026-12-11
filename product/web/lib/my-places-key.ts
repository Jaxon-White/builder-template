// Shared by lib/my-places.ts (browser) and the root layout (server), so kept free of React hooks.

/** Where a leader's own places are kept in the browser (spec 010). */
export const MY_PLACES_KEY = "resource-navigator.my-places.v1";

/** Set on <html> while the list has places, so CSS can hide the shared list before React loads. */
export const HAS_PLACES_ATTR = "data-my-places";

/**
 * Runs in <head> before the page paints, so a leader with their own list never sees the
 * Provo places flash up first.
 */
export const HAS_PLACES_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(MY_PLACES_KEY)})||"[]");if(Array.isArray(p)&&p.length)document.documentElement.setAttribute(${JSON.stringify(HAS_PLACES_ATTR)},"")}catch(e){}`;
