import Link from "next/link";
import { Handoff } from "@/components/handoff";
import { callAheadReason, checkedAgoText, isVetted, type CallAheadReason } from "@/lib/freshness";
import { hoursLine } from "@/lib/hours";
import { subcategoryInfo } from "@/lib/subcategories";
import { CATEGORY_LABELS, type Resource } from "@/lib/types";

export function OpenBadge({ open, always, unknown }: { open: boolean; always?: boolean; unknown?: boolean }) {
  if (unknown && !always) {
    return <span className="text-xs font-semibold text-muted">Call for hours</span>;
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${open ? "text-open" : "text-closed"}`}
    >
      <span className={`h-2 w-2 rounded-full ${open ? "bg-open" : "bg-closed"}`} aria-hidden />
      {always ? "Open 24 hours" : open ? "Open now" : "Closed now"}
    </span>
  );
}

/** A leader's own places (spec 010) open on their device; shared places on the server. */
export function detailHref(r: Resource): string {
  return r.addedBy ? `/my-places/${r.id}` : `/resources/${r.id}`;
}

/** Vetted = confirmed by phone recently (see isVetted). `detail` adds when it was checked. */
export function VettedBadge({ resource: r, detail }: { resource: Resource; detail?: boolean }) {
  if (r.addedBy) {
    // Never checked by the upkeep team, so never "Vetted".
    return (
      <span
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
          r.addedBy === "ai" ? "bg-amber-50 text-amber-900" : "bg-primary-soft text-primary"
        }`}
      >
        {r.addedBy === "ai" ? "Found by AI · call to confirm" : "Added by you"}
      </span>
    );
  }
  const vetted = isVetted(r);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
        vetted ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"
      }`}
    >
      <span aria-hidden>{vetted ? "✓" : "!"}</span>
      {vetted ? "Vetted" : "Not vetted"}
      {detail && vetted && <span className="font-normal">· {checkedAgoText(r).toLowerCase()}</span>}
    </span>
  );
}

const CALL_AHEAD_TEXT: Record<CallAheadReason, string> = {
  unreachable: "Couldn't reach them on the last check.",
  unconfirmed: "Not confirmed by phone yet.",
  stale: "Not checked in over 2 months.",
};

export function CallAheadWarning({ reason }: { reason: CallAheadReason }) {
  return (
    <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
      {CALL_AHEAD_TEXT[reason]} Call ahead before sending someone.
    </p>
  );
}

/** A place's subcategories, then its other tags. */
export function helpsWith(r: Resource): string[] {
  return [...r.subcategories, ...r.tags.filter((t) => !r.subcategories.includes(t))];
}

/** `resource` adds HQ's definition on hover for tags that are its subcategories. */
export function TagChips({ tags, resource: r }: { tags: string[]; resource?: Resource }) {
  if (tags.length === 0) return null;
  const definition = (t: string) =>
    r && r.subcategories.includes(t) ? subcategoryInfo(t, [r.category, ...r.alsoOffers])?.definition : undefined;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
      {tags.map((t) => (
        <li
          key={t}
          title={definition(t)}
          className="rounded-full border border-primary/25 bg-primary-soft px-3 py-1 text-xs font-medium text-primary"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

const CARD_TAGS = 4;

export function ResourceCard({
  resource: r,
  openNow,
  reasons,
  matchTerms = [],
}: {
  resource: Resource;
  openNow: boolean;
  reasons?: string[];
  /** Search words; tags they match are shown first so it's clear why the place came up. */
  matchTerms?: string[];
}) {
  const matches = (t: string) => matchTerms.some((w) => t.toLowerCase().includes(w));
  const all = helpsWith(r);
  const tags = [...all.filter(matches), ...all.filter((t) => !matches(t))].slice(0, CARD_TAGS);

  return (
    <article className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <Link href={detailHref(r)} className="block space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {[CATEGORY_LABELS[r.category], r.city].filter(Boolean).join(" · ")}
          </span>
          <span className="flex items-center gap-2">
            <VettedBadge resource={r} />
            <OpenBadge open={openNow} always={r.open24h} unknown={!r.hoursKnown} />
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug">{r.name}</h3>
        {reasons && reasons.length > 0 ? (
          <p className="text-sm font-medium text-primary">{reasons.slice(0, 3).join(" · ")}</p>
        ) : (
          <p className="text-sm text-muted">{r.description}</p>
        )}
        <p className="text-sm text-muted">{hoursLine(r)}</p>
        {r.lastVerified && <p className="text-xs text-muted">{checkedAgoText(r)}</p>}
        <span className="text-sm font-medium text-primary underline underline-offset-2">Details</span>
      </Link>
      <CallAhead resource={r} />
      <Handoff resource={r} />
      {tags.length > 0 && (
        <div className="space-y-1.5 border-t border-border pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Helps with</p>
          <TagChips tags={tags} resource={r} />
          {all.length > tags.length && (
            <Link
              href={detailHref(r)}
              className="inline-block rounded-full border border-border px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              +{all.length - tags.length} more
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

function CallAhead({ resource }: { resource: Resource }) {
  const reason = callAheadReason(resource);
  return reason ? <CallAheadWarning reason={reason} /> : null;
}
