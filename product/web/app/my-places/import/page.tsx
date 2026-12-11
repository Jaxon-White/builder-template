"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { readPlaces } from "@/lib/ai-places";
import { hoursSummary } from "@/lib/hours";
import { addPlaces, useMyPlaces } from "@/lib/my-places";
import { CATEGORY_LABELS } from "@/lib/types";

// Where the AI's places come back (spec 010): from the return link's # (never sent to the
// server) or from a paste. Nothing is added until the leader reviews and taps Add.

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function ImportPage() {
  const router = useRouter();
  const existing = useMyPlaces();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const [pasted, setPasted] = useState("");
  const [submitted, setSubmitted] = useState("");
  // Ids the leader unchecked (or checked back on, for ones that start unchecked).
  const [toggled, setToggled] = useState<Set<string>>(new Set());
  const [saveFailed, setSaveFailed] = useState(false);

  const source = submitted || hash;
  const result = useMemo(() => (source ? readPlaces(source) : null), [source]);

  if (existing === null) return <p className="text-sm text-muted">Loading…</p>;

  const names = new Set(existing.map((p) => p.name.trim().toLowerCase()));
  const already = (name: string) => names.has(name.trim().toLowerCase());
  const places = result && "places" in result ? result.places : [];
  // Places already in the list start unchecked, so a second import doesn't double them up.
  const isChecked = (id: string, name: string) => !already(name) !== toggled.has(id);
  const chosen = places.filter((p) => isChecked(p.id, p.name));

  function toggle(id: string) {
    const next = new Set(toggled);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setToggled(next);
  }

  function add() {
    if (!addPlaces(chosen)) {
      setSaveFailed(true);
      return;
    }
    router.push("/my-places");
  }

  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h1 className="text-2xl font-semibold">Add places from your AI</h1>
        <p className="text-sm text-muted">
          Check the places to keep. They&apos;re saved on this device only.
        </p>
      </section>

      {result && "error" in result && source && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-900">
          {result.error}
        </p>
      )}

      {places.length > 0 && (
        <section className="space-y-3">
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            An AI found these and nobody has checked them. Look over each one, and call ahead before
            sending anyone.
            {result && "skipped" in result && result.skipped > 0 && (
              <>
                {" "}
                {result.skipped} {result.skipped === 1 ? "place was" : "places were"} left out for missing a
                name, a category, or a phone number or address.
              </>
            )}
          </p>

          <ul className="space-y-2">
            {places.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer gap-3 rounded-2xl border border-border bg-surface p-4 has-[:checked]:border-primary">
                  <input
                    type="checkbox"
                    checked={isChecked(p.id, p.name)}
                    onChange={() => toggle(p.id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
                  />
                  <span className="min-w-0 flex-1 space-y-1 text-sm">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-muted">
                      {[CATEGORY_LABELS[p.category], p.city].filter(Boolean).join(" · ")}
                    </span>
                    <span className="block text-base font-semibold">{p.name}</span>
                    {already(p.name) && (
                      <span className="block font-medium text-amber-900">Already in your list</span>
                    )}
                    {p.phone && <span className="block">{p.phone}</span>}
                    {p.address && <span className="block text-muted">{p.address}</span>}
                    <span className="block text-muted">{hoursSummary(p)}</span>
                    {p.source ? (
                      <a
                        href={p.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block break-words text-primary underline"
                      >
                        Source: {p.source.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)}
                      </a>
                    ) : (
                      <span className="block font-medium text-amber-900">No source page given</span>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>

          {saveFailed && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-900">
              This browser wouldn&apos;t save them. It may be in private mode, or its storage may be full.
            </p>
          )}

          <button
            type="button"
            onClick={add}
            disabled={chosen.length === 0}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-primary text-base font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {chosen.length === 0
              ? "Check a place to add it"
              : `Add ${chosen.length} ${chosen.length === 1 ? "place" : "places"}`}
          </button>
        </section>
      )}

      <form
        className="space-y-2 rounded-2xl border border-border bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setToggled(new Set());
          setSubmitted(pasted);
        }}
      >
        <label htmlFor="pasted" className="block font-semibold">
          {places.length > 0 ? "Paste a different answer" : "Paste the AI's answer"}
        </label>
        <p className="text-sm text-muted">
          In the AI&apos;s answer, tap Copy on the code block (or copy the whole answer) and paste it here.
        </p>
        <textarea
          id="pasted"
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          rows={5}
          className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!pasted.trim()}
          className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          Read the places
        </button>
      </form>

      <Link href="/my-places" className="inline-block text-sm font-medium text-primary underline">
        ← My places
      </Link>
    </div>
  );
}
