import { DAY_HOURS } from "@/lib/hours";
import { blankPlace } from "@/lib/my-places";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DAYS,
  FOR_GROUPS,
  STATE_NAMES,
  toCategory,
  toForGroup,
  type Category,
  type Resource,
} from "@/lib/types";

// "Fill your list with your own AI" (spec 010): the app writes a prompt, the leader's own AI
// searches the web, and its answer comes back through a link or a paste. Nothing goes through
// our server, and the prompt holds only a ZIP code and state, never anything about the person.

export const MAX_PLACES = 15;

/** Where the places come back: the part after # never reaches the server. */
export const IMPORT_PATH = "/my-places/import";

/** Good starting pages for a state and ZIP, from resource-lists/federal.json (tested Oct 2026). */
function startingPages(zip: string, state: string): string[] {
  const name = STATE_NAMES[state] ?? state;
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  return [
    `211 for ${name}: https://www.211.org (find the ${name} 211 site and its printable resource lists)`,
    `HUD local homeless help: https://www.hud.gov/findshelter`,
    `Food banks: https://www.feedingamerica.org/find-your-local-foodbank?zip=${zip}`,
    `SNAP (food stamps) offices: https://www.fns.usda.gov/snap-directory-entry/${slug}`,
    `WIC: https://www.fns.usda.gov/contact/wic/${slug}`,
    `Job centers: https://www.careeronestop.org/LocalHelp/AmericanJobCenters/find-american-job-centers.aspx?location=${zip}&radius=25`,
    `Reentry programs: https://www.careeronestop.org/LocalHelp/EmploymentAndTraining/find-reentry-programs.aspx?location=${zip}`,
    `Free legal aid: https://www.lsc.gov/about-lsc/our-grantees`,
    `Centers for Independent Living: https://www.ilru.org/cil-directory/${state.toLowerCase()}`,
    `Catholic Charities: https://www.catholiccharitiesusa.org/find-help/`,
    `Addiction and mental health treatment: https://findtreatment.gov/`,
    `The county's and city's own websites, and the local Continuum of Care (homeless services lead agency).`,
  ];
}

export function buildPrompt(zip: string, state: string, origin: string): string {
  const name = STATE_NAMES[state] ?? state;
  const example = {
    places: [
      {
        name: "",
        category: "food",
        also: [],
        description: "",
        phone: "",
        address: "",
        city: "",
        state,
        hours: Object.fromEntries(DAYS.map((d) => [d, d === "Mon" ? "09:00-17:00" : ""])),
        open24h: false,
        walkIn: false,
        free: false,
        website: "",
        serves: [],
        eligibility: "",
        howToApply: "",
        whatToBring: [],
        sources: ["https://"],
      },
    ],
  };

  return `I'm a church volunteer helping people who are homeless or in need near ZIP ${zip}, ${name}. Search the web and find up to ${MAX_PLACES} real local places within about 30 miles that help them. Shelter and food first, then clinics, mental health, addiction recovery, clothing, ID replacement, transportation, utility bills, jobs, legal aid, and help for veterans, seniors, people with disabilities, abuse survivors and people leaving jail.

You must search the web for this. If you can't, say so and stop.

Good places to start:
${startingPages(zip, state).map((p) => `- ${p}`).join("\n")}

Rules:
- Only places that are open today, checked on their own website or an official page.
- Never guess. Use "" or [] for anything no page says.
- hours: 24-hour "HH:MM-HH:MM" for each day, "" when closed.
- category and also: only these: ${CATEGORIES.join(", ")}.
- serves: only these, and only if the program is limited to that group, else []: ${FOR_GROUPS.join(", ")}.
- sources: the pages you took the facts from.

Answer with:
1. One code block holding only the JSON, in this format:
${JSON.stringify(example)}
2. Then this link, with the same JSON percent-encoded (like encodeURIComponent) after the #. If you can run code, use it to build the link. Label it "Add these places to Resource Navigator":
${origin}${IMPORT_PATH}#`;
}

export function chatGptUrl(prompt: string): string {
  return `https://chatgpt.com/?hints=search&q=${encodeURIComponent(prompt)}`;
}

export function claudeUrl(prompt: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
}

// ---------------------------------------------------------------------------------------------
// Reading the AI's answer back

/** Everything worth trying to parse in a link, a hash, or a pasted answer, most likely first. */
function candidates(text: string): string[] {
  const out: string[] = [];
  const add = (s: string | undefined) => {
    const t = s?.trim();
    if (t && !out.includes(t)) out.push(t);
  };

  let t = text.trim();
  // A whole link, or just the part after #.
  const hash = t.indexOf("#");
  if (/^https?:\/\//i.test(t) && hash !== -1) t = t.slice(hash + 1);
  t = t.replace(/^#/, "").replace(/^(places|p|data)=/, "");

  const decoded = (() => {
    try {
      return decodeURIComponent(t.replace(/\+/g, " "));
    } catch {
      return undefined;
    }
  })();

  for (const s of [t, decoded]) {
    if (!s) continue;
    add(s);
    // A ```json code block inside a longer answer.
    for (const m of s.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) add(m[1]);
    // The outermost {...} or [...].
    for (const [open, close] of [["{", "}"], ["[", "]"]]) {
      const a = s.indexOf(open);
      const b = s.lastIndexOf(close);
      if (a !== -1 && b > a) add(s.slice(a, b + 1));
    }
  }
  // Some AIs send base64 instead of percent-encoding.
  if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(t) && t.length > 20) {
    try {
      const bytes = Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
      add(new TextDecoder().decode(bytes));
    } catch {
      // Not base64 after all.
    }
  }
  return out;
}

function parseAny(text: string): unknown[] | null {
  for (const c of candidates(text)) {
    try {
      // Curly quotes sneak in when an answer is copied as rich text.
      const v: unknown = JSON.parse(c.replace(/[“”]/g, '"'));
      const list = Array.isArray(v) ? v : (v as { places?: unknown })?.places;
      if (Array.isArray(list)) return list;
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

const LABEL_TO_CATEGORY = new Map<string, Category>(
  CATEGORIES.flatMap((c) => [
    [CATEGORY_LABELS[c].toLowerCase(), c],
    [c.replace(/-/g, " "), c],
  ]),
);

function category(v: unknown): Category | null {
  if (typeof v !== "string") return null;
  const k = v.trim().toLowerCase();
  return toCategory(k) ?? toCategory(k.replace(/\s+/g, "-")) ?? LABEL_TO_CATEGORY.get(k) ?? null;
}

function str(v: unknown, max = 600): string {
  return typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "";
}

function strList(v: unknown, max = 20): string[] {
  const list = Array.isArray(v) ? v : typeof v === "string" && v ? [v] : [];
  return list.map((x) => str(x, 300)).filter(Boolean).slice(0, max);
}

function url(v: unknown): string {
  const s = str(v, 500);
  return /^https?:\/\/[^\s]+$/i.test(s) ? s : "";
}

/** "9:00-17:00", "09:00 - 17:00" → "09:00-17:00"; anything else → "". */
function dayHours(v: unknown): string {
  const m = str(v).match(/^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/);
  if (!m) return "";
  const value = `${m[1].padStart(2, "0")}:${m[2]}-${m[3].padStart(2, "0")}:${m[4]}`;
  return DAY_HOURS.test(value) ? value : "";
}

const STATE_BY_NAME = new Map(Object.entries(STATE_NAMES).map(([code, name]) => [name.toLowerCase(), code]));

function stateCode(v: unknown): string {
  const s = str(v, 40);
  if (STATE_NAMES[s.toUpperCase()]) return s.toUpperCase();
  return STATE_BY_NAME.get(s.toLowerCase()) ?? "";
}

/** One place from the AI, or null if it lacks a name, a known category, or a way to reach it. */
function toPlace(raw: unknown): Resource | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 200);
  const main = category(r.category);
  const phone = str(r.phone, 60);
  const address = str(r.address, 200);
  if (!name || !main || (!phone && !address)) return null;

  const place = blankPlace("ai");
  const hours = (r.hours && typeof r.hours === "object" ? r.hours : {}) as Record<string, unknown>;
  for (const d of DAYS) place[`hours${d}`] = dayHours(hours[d]);
  const sources = strList(r.sources).map(url).filter(Boolean);

  return {
    ...place,
    name,
    category: main,
    alsoOffers: [...new Set(strList(r.also).map(category))].filter((c): c is Category => !!c && c !== main),
    description: str(r.description),
    phone,
    address,
    city: str(r.city, 100),
    state: stateCode(r.state),
    open24h: r.open24h === true,
    hoursKnown: r.open24h === true || DAYS.some((d) => place[`hours${d}`] !== ""),
    walkIn: r.walkIn === true,
    free: r.free === true,
    website: url(r.website),
    serves: strList(r.serves).map(toForGroup).filter((g) => g !== null),
    eligibility: str(r.eligibility),
    howToApply: str(r.howToApply),
    whatToBring: strList(r.whatToBring),
    factSources: sources,
    source: sources[0] ?? url(r.website),
  };
}

export type ReadResult = { places: Resource[]; skipped: number } | { error: string };

/** Places from a return link's hash or a pasted answer, checked and cleaned. */
export function readPlaces(text: string): ReadResult {
  if (!text.trim()) return { error: "Nothing to read yet." };
  const list = parseAny(text);
  if (!list) {
    return {
      error:
        "Couldn't find the list of places in that. In the AI's answer, tap Copy on the code block and paste it here.",
    };
  }
  const places = list.map(toPlace).filter((p): p is Resource => p !== null).slice(0, MAX_PLACES * 2);
  if (places.length === 0) {
    return { error: "The answer had no places with a name, a category and a phone number or address." };
  }
  return { places, skipped: list.length - places.length };
}
