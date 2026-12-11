"use client";

import Link from "next/link";
import { setProvoStarter, useMyPlaces, useProvoStarter } from "@/lib/my-places";
import { CATEGORY_LABELS } from "@/lib/types";
import { AiFinder } from "./ai-finder";

/**
 * Where every leader builds their list (spec 010, decision 009): their own AI finds places, they
 * add custom ones, and leaders near Provo can switch on the phone-checked list. It's the home page
 * until the list has something in it.
 */
export function FindPlaces() {
  const places = useMyPlaces();
  const useProvo = useProvoStarter();
  const empty = places !== null && places.length === 0 && !useProvo;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold">{empty ? "First, find places near you" : "My places"}</h1>
        <p className="text-sm text-muted">
          {empty
            ? "Find help works from your own list of places. Have your AI find them, add your own, or both."
            : "Find help and Resources use the places on this list."}
        </p>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Saved on this device only. Clearing your browser or switching phones loses this list.
        </p>
      </section>

      <AiFinder />

      <section className="space-y-2 rounded-2xl border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold">Add a custom place</h2>
        <p className="text-sm text-muted">Know a place the AI missed, like a ward pantry or a local shelter? Add it yourself.</p>
        <Link
          href="/my-places/new"
          className="flex min-h-12 items-center justify-center rounded-xl border border-primary bg-primary-soft text-sm font-semibold text-primary"
        >
          + Add a custom place
        </Link>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={Boolean(useProvo)}
            disabled={useProvo === null}
            onChange={(e) => setProvoStarter(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
          />
          <span className="space-y-1">
            <span className="block font-semibold">Near Provo, Utah? Add our phone-checked places</span>
            <span className="block text-sm text-muted">
              Places in Utah County that volunteers call every month. They stay up to date on their own.
            </span>
          </span>
        </label>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          Your places{places && places.length > 0 ? ` (${places.length})` : ""}
        </h2>

        {places === null ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : places.length === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
            {useProvo
              ? "Only the Provo places so far. Places you find or add show up here."
              : "No places yet. Places you find or add show up here."}
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {places.map((p) => (
              <li key={p.id}>
                <Link href={`/my-places/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-background">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="text-sm text-muted">
                      {[CATEGORY_LABELS[p.category], p.city].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      p.addedBy === "ai" ? "bg-amber-50 text-amber-900" : "bg-primary-soft text-primary"
                    }`}
                  >
                    {p.addedBy === "ai" ? "Found by AI" : "Added by you"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!empty && places !== null && (
          <Link
            href="/intake"
            className="flex min-h-14 items-center justify-center rounded-2xl bg-primary text-base font-semibold text-white hover:bg-primary-hover"
          >
            Find help for someone →
          </Link>
        )}
      </section>
    </div>
  );
}
