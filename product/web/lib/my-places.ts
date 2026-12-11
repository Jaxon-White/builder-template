import { useSyncExternalStore } from "react";
import { MY_PLACES_KEY as KEY, SHARED_ONLY_ATTR, USE_PROVO_KEY } from "@/lib/my-places-key";
import { DAY_HOURS_FIELDS, type DailyHours, type Resource } from "@/lib/types";

// A leader's own places (spec 010, decisions 008 and 009), and whether they turned on the
// phone-checked Provo starter list. Both live only in this browser's storage and are never sent
// to the server. Browser-only: call these from client components.

const CHANGED = "my-places-changed";

/** The device's time zone, so "Open now" is right wherever the leader is. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Denver";
  } catch {
    return "America/Denver";
  }
}

/** A place with every field empty, ready to fill in. */
export function blankPlace(addedBy: "you" | "ai" = "you"): Resource {
  return {
    id: `my-${crypto.randomUUID()}`,
    status: "active",
    name: "",
    category: "homeless-services",
    alsoOffers: [],
    subcategories: [],
    tags: [],
    description: "",
    phone: "",
    address: "",
    city: "",
    county: "",
    state: "",
    serves: [],
    eligibility: "",
    qualifiers: [],
    howToApply: "",
    whatToBring: [],
    languages: "",
    factSources: [],
    hoursNote: "",
    hoursKnown: false,
    open24h: false,
    seasonStart: "",
    seasonEnd: "",
    walkIn: false,
    petsAllowed: false,
    free: false,
    lastVerified: "",
    website: "",
    source: "",
    ...(Object.fromEntries(DAY_HOURS_FIELDS.map((f) => [f, ""])) as DailyHours),
    addedBy,
    timeZone: deviceTimeZone(),
  };
}

// Parsed once per change: useSyncExternalStore needs the same array back until something changes.
let cachedRaw: string | null | undefined;
let cached: Resource[] = [];

function read(): Resource[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage blocked (private window, settings): behave as an empty list.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const list: unknown = raw ? JSON.parse(raw) : [];
      cached = Array.isArray(list)
        ? list
            .filter((p) => p && typeof p === "object" && typeof p.id === "string" && typeof p.name === "string")
            .map((p) => ({ ...blankPlace(), ...p }) as Resource)
        : [];
    } catch {
      cached = [];
    }
  }
  return cached;
}

function readUseProvo(): boolean {
  try {
    return localStorage.getItem(USE_PROVO_KEY) === "1";
  } catch {
    return false;
  }
}

/** Keeps the <html> attribute the <head> script sets in step with the saved state. */
function changed() {
  document.documentElement.toggleAttribute(SHARED_ONLY_ATTR, readUseProvo() && read().length === 0);
  window.dispatchEvent(new Event(CHANGED));
}

/** Saves the whole list. False if the browser refused (storage full or blocked). */
function write(list: Resource[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    return false;
  }
  changed();
  return true;
}

function subscribe(onChange: () => void) {
  // "storage" fires when another tab changes the list.
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The leader's places, or null while the page is still loading (on the server, always null). */
export function useMyPlaces(): Resource[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Whether the Provo starter list is on, or null while the page is still loading. */
export function useProvoStarter(): boolean | null {
  return useSyncExternalStore(subscribe, readUseProvo, () => null);
}

export function setProvoStarter(on: boolean): boolean {
  try {
    if (on) localStorage.setItem(USE_PROVO_KEY, "1");
    else localStorage.removeItem(USE_PROVO_KEY);
  } catch {
    return false;
  }
  changed();
  return true;
}

export function addPlaces(places: Resource[]): boolean {
  return write([...read(), ...places]);
}

export function savePlace(place: Resource): boolean {
  const list = read();
  const i = list.findIndex((p) => p.id === place.id);
  return write(i === -1 ? [...list, place] : list.map((p) => (p.id === place.id ? place : p)));
}

export function deletePlace(id: string): boolean {
  return write(read().filter((p) => p.id !== id));
}
