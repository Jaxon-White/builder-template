"use client";

import Link from "next/link";
import { useMyPlaces } from "@/lib/my-places";
import { CATEGORY_LABELS } from "@/lib/types";
import { AiFinder } from "./ai-finder";

// A leader's own places (spec 010): kept on this device only, used by the finder instead of
// the Provo list whenever there is at least one.

export default function MyPlacesPage() {
  const places = useMyPlaces();

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold">My places</h1>
        <p className="text-sm text-muted">
          Not near Provo? Add places near you. Once you add one, Find help and Resources show only your
          places.
        </p>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Saved on this device only. Clearing your browser or switching phones loses this list.
        </p>
      </section>

      <AiFinder />

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">
            Your places{places && places.length > 0 ? ` (${places.length})` : ""}
          </h2>
          <Link href="/my-places/new" className="shrink-0 text-sm font-medium text-primary underline">
            + Add by hand
          </Link>
        </div>

        {places === null ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : places.length === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
            No places yet. Until you add one, the app shows the Provo-area list.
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
      </section>
    </div>
  );
}
