import type { Category, Gender, Household, IntakeAnswers, Situation } from "@/lib/types";

// The "20 Questions" intake (spec 009). Each area opens with one broad question; its
// follow-ups are asked only after a yes, so a no skips the whole area. Questions are written to
// be read aloud to the person.

/** "yes" | "no" | "skip" for yes/no questions; an option value for pick questions. */
export type Answer = string;
export type AnswerRecord = Record<string, Answer>;

type Effect = {
  needs?: Category[];
  situations?: Situation[];
  household?: Household;
  gender?: Gender;
};

export type AreaId = "safety" | "stay" | "with" | "basics" | "health" | "work" | "legal" | "about";

export const AREAS: { id: AreaId; label: string; needs: Category[] }[] = [
  { id: "safety", label: "Safety", needs: ["domestic-violence", "homeless-services"] },
  { id: "stay", label: "A place to stay", needs: ["homeless-services", "housing"] },
  { id: "with", label: "Who's with you", needs: [] },
  {
    id: "basics",
    label: "Everyday basics",
    needs: ["food", "clothing-household", "utilities", "transportation", "id-replacement"],
  },
  { id: "health", label: "Health", needs: ["medical", "mental-health", "addiction", "disability"] },
  { id: "work", label: "Work and school", needs: ["employment", "education"] },
  { id: "legal", label: "Legal", needs: ["legal"] },
  { id: "about", label: "About you", needs: [] },
];

export type Question = {
  id: string;
  area: AreaId;
  text: string;
  /** Asked only after this question was answered yes. */
  parent?: string;
  /** Extra condition on earlier answers. */
  showIf?: (r: AnswerRecord) => boolean;
  /** Present for pick-one questions; yes/no otherwise. */
  options?: { value: string; label: string }[];
  /** What each answer adds. */
  effects: Record<Answer, Effect>;
};

const need = (...needs: Category[]): Effect => ({ needs });
const sit = (...situations: Situation[]): Effect => ({ situations });

export const QUESTIONS: Question[] = [
  // Safety
  {
    id: "unsafe",
    area: "safety",
    text: "Is anyone hurting you, or making you feel unsafe?",
    effects: { yes: sit("abuse") },
  },
  {
    id: "unsafe-tonight",
    area: "safety",
    parent: "unsafe",
    text: "Do you need a safe place to stay away from them tonight?",
    effects: { yes: need("homeless-services") },
  },

  // A place to stay
  {
    id: "stay",
    area: "stay",
    text: "Is where you're staying a problem right now, like having nowhere to sleep, being about to lose it, or being behind on rent?",
    effects: {},
  },
  {
    id: "stay-tonight",
    area: "stay",
    parent: "stay",
    text: "Do you need somewhere to sleep tonight?",
    effects: { yes: need("homeless-services") },
  },
  {
    id: "stay-daily",
    area: "stay",
    parent: "stay",
    text: "Do you need showers, laundry, a mailing address or a place to keep your things?",
    effects: { yes: need("homeless-services") },
  },
  {
    id: "stay-losing",
    area: "stay",
    parent: "stay",
    text: "Are you about to lose your home, or behind on rent?",
    effects: { yes: need("housing") },
  },
  {
    id: "stay-long-term",
    area: "stay",
    parent: "stay",
    text: "Are you looking for a place to live long term?",
    effects: { yes: need("housing") },
  },
  {
    id: "stay-pet",
    area: "stay",
    parent: "stay",
    text: "Do you have a pet with you?",
    effects: { yes: sit("pets") },
  },

  // Who's with you
  {
    id: "with",
    area: "with",
    text: "Is anyone with you, like children or a partner?",
    effects: { no: { household: "alone" } },
  },
  {
    id: "with-kids",
    area: "with",
    parent: "with",
    text: "Do you have children with you?",
    effects: { yes: { household: "kids" } },
  },
  {
    id: "with-partner",
    area: "with",
    parent: "with",
    text: "Do you have a spouse or partner with you?",
    effects: { yes: { household: "partner" } },
  },

  // Everyday basics
  {
    id: "basics",
    area: "basics",
    text: "Are you short on everyday basics, like food, clothes, a phone or a way to get around?",
    effects: {},
  },
  { id: "basics-food", area: "basics", parent: "basics", text: "Do you need food?", effects: { yes: need("food") } },
  {
    id: "basics-clothes",
    area: "basics",
    parent: "basics",
    text: "Do you need clothes, a coat, blankets, baby items or things for a home?",
    effects: { yes: need("clothing-household") },
  },
  {
    id: "basics-phone",
    area: "basics",
    parent: "basics",
    text: "Do you need a phone, or help with power, gas, water or internet bills?",
    effects: { yes: need("utilities") },
  },
  {
    id: "basics-ride",
    area: "basics",
    parent: "basics",
    text: "Do you need a ride, a bus pass or gas?",
    effects: { yes: need("transportation") },
  },
  {
    id: "basics-id",
    area: "basics",
    parent: "basics",
    text: "Are you missing a photo ID or your birth certificate?",
    effects: { yes: need("id-replacement") },
  },

  // Health
  {
    id: "health",
    area: "health",
    text: "Do you have any health needs, like for your body, teeth or eyes, your mind or feelings, or with drugs or alcohol?",
    effects: {},
  },
  {
    id: "health-medical",
    area: "health",
    parent: "health",
    text: "Do you need a doctor, dentist, eye doctor or medicine?",
    effects: { yes: need("medical") },
  },
  {
    id: "health-mental",
    area: "health",
    parent: "health",
    text: "Have you been feeling very down, anxious or overwhelmed?",
    effects: { yes: need("mental-health") },
  },
  {
    id: "health-addiction",
    area: "health",
    parent: "health",
    text: "Has drinking or drug use made things harder for you?",
    effects: { yes: need("addiction") },
  },
  {
    id: "health-disability",
    area: "health",
    parent: "health",
    text: "Do you have a disability that makes it hard to work?",
    effects: {},
  },
  {
    id: "health-ssi",
    area: "health",
    parent: "health-disability",
    text: "Are you already approved for SSI or SSDI?",
    effects: { yes: sit("disability-approved"), no: need("disability") },
  },

  // Work and school
  { id: "work", area: "work", text: "Do you want help with work or school?", effects: {} },
  {
    id: "work-job",
    area: "work",
    parent: "work",
    text: "Would you like help finding a job, even temporary work?",
    effects: { yes: need("employment") },
  },
  {
    id: "work-school",
    area: "work",
    parent: "work",
    text: "Would you like to finish school, get a GED, learn English or learn a trade?",
    effects: { yes: need("education") },
  },

  // Legal
  {
    id: "legal",
    area: "legal",
    text: "Are you dealing with anything legal, like court, jail or prison, immigration, family matters or taxes?",
    effects: {},
  },
  {
    id: "legal-court",
    area: "legal",
    parent: "legal",
    text: "Do you have a court date, an eviction, or a family or tax matter?",
    effects: { yes: need("legal") },
  },
  {
    id: "legal-jail",
    area: "legal",
    parent: "legal",
    text: "Have you been in jail or prison in the last few years?",
    effects: { yes: sit("reentry") },
  },
  {
    id: "legal-immigration",
    area: "legal",
    parent: "legal",
    text: "Do you need help with immigration?",
    effects: { yes: { needs: ["legal"], situations: ["immigrant"] } },
  },

  // About you
  { id: "veteran", area: "about", text: "Have you served in the military?", effects: { yes: sit("veteran") } },
  {
    id: "age",
    area: "about",
    text: "How old are you?",
    options: [
      { value: "under-18", label: "Under 18" },
      { value: "18-24", label: "18 to 24" },
      { value: "25-59", label: "25 to 59" },
      { value: "60-plus", label: "60 or older" },
    ],
    effects: { "under-18": sit("under-18"), "18-24": sit("young-adult"), "60-plus": sit("senior") },
  },
  {
    id: "language",
    area: "about",
    text: "Are you more comfortable in a language other than English?",
    effects: { yes: sit("immigrant") },
  },
  {
    id: "gender",
    area: "about",
    text: "Are you a man or a woman?",
    options: [
      { value: "man", label: "Man" },
      { value: "woman", label: "Woman" },
    ],
    effects: { man: { gender: "man" }, woman: { gender: "woman" } },
  },
];

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
const children = (id: string) => QUESTIONS.filter((q) => q.parent === id);

/**
 * Whether a question can lead anywhere useful: it adds something some place can help with
 * (or a situation, household or gender, which always matter), or one of its follow-ups does.
 * Keeps people from being asked about help the app can't point to.
 */
function useful(q: Question, offered: Category[]): boolean {
  const effects = Object.values(q.effects);
  const own = effects.some(
    (e) => e.situations?.length || e.household || e.gender || e.needs?.some((n) => offered.includes(n)),
  );
  return own || children(q.id).some((c) => useful(c, offered));
}

/** Whether a question is reached with these answers: every question above it was answered yes. */
function reached(q: Question, r: AnswerRecord): boolean {
  if (q.showIf && !q.showIf(r)) return false;
  if (!q.parent) return true;
  const parent = BY_ID.get(q.parent)!;
  return r[q.parent] === "yes" && reached(parent, r);
}

/** The questions this person could be asked, in order, given what the app offers. */
export function questionsFor(offered: Category[]): Question[] {
  return QUESTIONS.filter((q) => useful(q, offered));
}

/** The next question to ask, or null when intake is done. */
export function nextQuestion(r: AnswerRecord, offered: Category[]): Question | null {
  return questionsFor(offered).find((q) => !(q.id in r) && reached(q, r)) ?? null;
}

export function areaOf(q: Question) {
  return AREAS.find((a) => a.id === q.area)!;
}

/** What the answers add up to. Rebuilt from scratch, so changed answers never leave stale needs. */
export function toIntake(r: AnswerRecord): IntakeAnswers {
  const out: IntakeAnswers = { needs: [], household: null, situations: [], gender: null };
  for (const q of QUESTIONS) {
    if (!(q.id in r) || !reached(q, r)) continue;
    const e = q.effects[r[q.id]];
    if (!e) continue;
    out.needs.push(...(e.needs ?? []));
    out.situations.push(...(e.situations ?? []));
    // "With children" wins over "with a partner": it's the one matching uses (family shelters,
    // places that don't take children). The summary still shows both.
    if (e.household && out.household !== "kids") out.household = e.household;
    if (e.gender) out.gender = e.gender;
  }
  out.needs = [...new Set(out.needs)];
  out.situations = [...new Set(out.situations)];
  return out;
}

/** Areas they said yes to where no follow-up turned up a need, so the helper can pick one. */
export function openAreas(r: AnswerRecord, offered: Category[]) {
  const found = toIntake(r);
  return AREAS.filter((a) => {
    const gateway = QUESTIONS.find((q) => q.area === a.id && !q.parent);
    if (!gateway || r[gateway.id] !== "yes" || a.needs.length === 0) return false;
    const areaQs = QUESTIONS.filter((q) => q.area === a.id);
    const addedSomething = areaQs.some((q) => {
      const e = q.id in r && reached(q, r) ? q.effects[r[q.id]] : undefined;
      return e?.needs?.some((n) => found.needs.includes(n)) || e?.situations?.length;
    });
    return !addedSomething && a.needs.some((n) => offered.includes(n));
  });
}

/** Plain words for each need, shown on the summary screen. */
export const NEED_LABELS: Record<Category, string> = {
  "homeless-services": "A place to sleep, meals, showers or mail",
  food: "Food",
  "domestic-violence": "Safety from abuse or violence",
  medical: "Medical, dental or vision care",
  "mental-health": "Mental health / someone to talk to",
  addiction: "Drug or alcohol recovery",
  housing: "Finding or keeping a place to live",
  "id-replacement": "Replacing an ID or birth certificate",
  "clothing-household": "Clothes, furniture or household goods",
  transportation: "A ride, bus pass or gas",
  utilities: "A phone, or help with power, phone or internet bills",
  employment: "Finding a job",
  legal: "Legal or tax help",
  education: "School, GED or job training",
  disability: "Help applying for disability benefits",
  reentry: "Help after jail or prison",
  seniors: "Help for older adults",
  veterans: "Help for veterans",
};

export const SITUATION_LABELS: Record<Situation, string> = {
  abuse: "Fleeing abuse or violence",
  veteran: "Veteran",
  "under-18": "Under 18",
  "young-adult": "Young adult (18 to 24)",
  pets: "Has a pet with them",
  immigrant: "Immigrant, refugee or speaks another language",
  senior: "Older adult",
  "disability-approved": "Approved for disability benefits (SSI or SSDI)",
  reentry: "Recently released from jail or prison",
};

export const HOUSEHOLD_LABELS: Record<Household, string> = {
  alone: "On their own",
  kids: "With children",
  partner: "With a partner or spouse",
};
