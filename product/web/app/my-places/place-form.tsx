"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DailyHoursFields } from "@/app/upkeep/[id]/daily-hours-fields";
import { DAY_HOURS } from "@/lib/hours";
import { blankPlace, savePlace } from "@/lib/my-places";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DAYS,
  FOR_GROUP_INFO,
  FOR_GROUPS,
  STATE_NAMES,
  type Category,
  type ForGroup,
  type Resource,
} from "@/lib/types";

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Add or edit one of the leader's own places (spec 010). Only name, need and a way to reach it are required. */
export function PlaceForm({ place }: { place?: Resource }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const start = place ?? blankPlace("you");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();

    const name = text("name");
    const category = text("category") as Category;
    const phone = text("phone");
    const address = text("address");
    const website = text("website");
    if (!name) return setError("Give the place a name.");
    if (!CATEGORIES.includes(category)) return setError("Pick the main thing it helps with.");
    if (!phone && !address) return setError("Add a phone number or an address, so people can reach it.");
    if (website && !/^https?:\/\/[^\s]+$/i.test(website)) {
      return setError("The website should start with https://");
    }

    const next: Resource = {
      ...start,
      name,
      category,
      alsoOffers: (f.getAll("also") as string[]).filter((c): c is Category => c !== category),
      phone,
      address,
      city: text("city"),
      state: text("state"),
      description: text("description"),
      open24h: f.get("open24h") === "on",
      hoursNote: text("hoursNote"),
      walkIn: f.get("walkIn") === "on",
      free: f.get("free") === "on",
      petsAllowed: f.get("petsAllowed") === "on",
      website,
      serves: f.getAll("serves") as ForGroup[],
      eligibility: text("eligibility"),
      howToApply: text("howToApply"),
      whatToBring: lines(f.get("whatToBring")),
    };
    for (const d of DAYS) {
      const value = f.get(`open-${d}`) ? `${text(`opens-${d}`)}-${text(`closes-${d}`)}` : "";
      next[`hours${d}`] = DAY_HOURS.test(value) ? value : "";
    }
    next.hoursKnown = next.open24h || DAYS.some((d) => next[`hours${d}`] !== "");

    if (!savePlace(next)) {
      return setError("This browser wouldn't save it. It may be in private mode, or its storage may be full.");
    }
    router.push(`/my-places/${next.id}`);
  }

  const field =
    "min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base outline-none focus:border-primary";
  const label = "block space-y-1 text-sm font-medium text-muted";
  const check = "flex min-h-11 items-center gap-3 text-base";

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <label className={label}>
        Name <span className="text-rose-700">*</span>
        <input name="name" defaultValue={start.name} className={field} />
      </label>

      <label className={label}>
        Main thing it helps with <span className="text-rose-700">*</span>
        <select name="category" defaultValue={place ? start.category : ""} className={field}>
          <option value="">Pick one</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className="pb-1 text-sm font-medium text-muted">Also helps with</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <label
              key={c}
              className="flex min-h-10 cursor-pointer items-center rounded-full border border-border bg-surface px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white"
            >
              <input type="checkbox" name="also" value={c} defaultChecked={start.alsoOffers.includes(c)} className="sr-only" />
              {CATEGORY_LABELS[c]}
            </label>
          ))}
        </div>
      </fieldset>

      <p className="text-sm text-muted">
        A phone number or an address is required. <span className="text-rose-700">*</span>
      </p>
      <label className={label}>
        Phone
        <input name="phone" type="tel" defaultValue={start.phone} className={field} />
      </label>
      <label className={label}>
        Street address
        <input name="address" autoComplete="street-address" defaultValue={start.address} className={field} />
      </label>
      <div className="grid grid-cols-[1fr_8rem] gap-2">
        <label className={label}>
          City
          <input name="city" defaultValue={start.city} className={field} />
        </label>
        <label className={label}>
          State
          <select name="state" defaultValue={start.state} className={field}>
            <option value="">—</option>
            {Object.keys(STATE_NAMES)
              .sort()
              .map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
          </select>
        </label>
      </div>

      <label className={label}>
        What they do
        <textarea name="description" rows={3} defaultValue={start.description} className={`${field} py-2`} />
      </label>

      <DailyHoursFields hours={start} />
      <label className={check}>
        <input type="checkbox" name="open24h" defaultChecked={start.open24h} className="h-5 w-5" />
        Open 24 hours
      </label>
      <label className={label}>
        Note about hours
        <input name="hoursNote" defaultValue={start.hoursNote} placeholder="Line up by 5 PM" className={field} />
      </label>

      <div>
        <label className={check}>
          <input type="checkbox" name="walkIn" defaultChecked={start.walkIn} className="h-5 w-5" />
          Walk-ins welcome
        </label>
        <label className={check}>
          <input type="checkbox" name="free" defaultChecked={start.free} className="h-5 w-5" />
          Free
        </label>
        <label className={check}>
          <input type="checkbox" name="petsAllowed" defaultChecked={start.petsAllowed} className="h-5 w-5" />
          Pets allowed
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="pb-1 text-sm font-medium text-muted">
          Only for <span className="font-normal">(leave empty if it&apos;s open to everyone)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {FOR_GROUPS.map((g) => (
            <label
              key={g}
              title={FOR_GROUP_INFO[g].who}
              className="flex min-h-10 cursor-pointer items-center rounded-full border border-border bg-surface px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white"
            >
              <input type="checkbox" name="serves" value={g} defaultChecked={start.serves.includes(g)} className="sr-only" />
              {FOR_GROUP_INFO[g].label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className={label}>
        Who qualifies
        <input name="eligibility" defaultValue={start.eligibility} className={field} />
      </label>
      <label className={label}>
        How to apply
        <textarea name="howToApply" rows={2} defaultValue={start.howToApply} className={`${field} py-2`} />
      </label>
      <label className={label}>
        What to bring <span className="font-normal">(one per line)</span>
        <textarea name="whatToBring" rows={3} defaultValue={start.whatToBring.join("\n")} className={`${field} py-2`} />
      </label>
      <label className={label}>
        Website
        <input name="website" type="url" defaultValue={start.website} placeholder="https://" className={field} />
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-900">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="min-h-14 rounded-2xl border border-border bg-surface font-semibold hover:border-primary"
        >
          Cancel
        </button>
        <button type="submit" className="min-h-14 rounded-2xl bg-primary font-semibold text-white hover:bg-primary-hover">
          Save place
        </button>
      </div>
    </form>
  );
}
