import Link from "next/link";
import { Handoff } from "@/components/handoff";
import { CallAheadWarning, OpenBadge, TagChips, VettedBadge } from "@/components/resource-card";
import { callAheadReason, checkedAgoText } from "@/lib/freshness";
import { hoursSummary, isOpenNow } from "@/lib/hours";
import { subcategoryInfo } from "@/lib/subcategories";
import { CATEGORY_LABELS, FOR_GROUP_INFO, STATE_NAMES, type Resource } from "@/lib/types";

/**
 * One place in full, for a shared place (server) or a leader's own place (their browser,
 * spec 010). `actions` sits under the call buttons, e.g. Edit and Delete for their own.
 */
export function ResourceDetail({ resource: r, actions }: { resource: Resource; actions?: React.ReactNode }) {
  const facts: [string, React.ReactNode][] = [
    [
      "Hours",
      <>
        {hoursSummary(r)}
        {r.hoursNote && <span className="block pt-1 text-muted">{r.hoursNote}</span>}
      </>,
    ],
    ["Where", [r.address, r.city].filter(Boolean).join(", ") || "Call to ask"],
    ["County / State", [r.county, STATE_NAMES[r.state] ?? r.state].filter(Boolean).join(", ") || "Not given"],
    ["Phone", r.phone],
    [
      "For",
      r.serves.length
        ? r.serves.map((g) => FOR_GROUP_INFO[g].label).join(", ")
        : r.noChildren
          ? "Adults without children"
          : "Open to everyone",
    ],
    ["Eligibility", r.eligibility],
    ["Walk-ins", r.walkIn ? "Yes" : "Call first"],
    // A leader's own places only record pets when allowed, so "no" may just mean unknown.
    ["Pets", r.petsAllowed ? "Allowed" : r.addedBy ? "Call to ask" : "Not allowed"],
    ["Cost", r.free ? "Free" : "Ask about cost; see details"],
  ];
  if (r.alsoOffers.length) facts.push(["Also offers", r.alsoOffers.map((c) => CATEGORY_LABELS[c]).join(", ")]);

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">
          {[CATEGORY_LABELS[r.category], r.city].filter(Boolean).join(" · ")}
        </span>
        <h1 className="text-2xl font-semibold leading-snug">{r.name}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <VettedBadge resource={r} detail />
          <OpenBadge open={isOpenNow(r)} always={r.open24h} unknown={!r.hoursKnown} />
        </div>
        <p className="text-base">{r.description}</p>
        <TagChips tags={r.tags.filter((t) => !r.subcategories.includes(t))} />
      </section>

      {r.status === "closed" ? (
        <p className="rounded-2xl bg-rose-50 p-4 text-sm font-medium text-rose-900">
          Marked closed on the last upkeep call. Don&apos;t send anyone here.
        </p>
      ) : (
        callAheadReason(r) && <CallAheadWarning reason={callAheadReason(r)!} />
      )}

      <Handoff resource={r} size="lg" />
      {actions}

      <dl className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {facts.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3 text-sm">
            <dt className="font-medium text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {r.website && (
          <div className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3 text-sm">
            <dt className="font-medium text-muted">Website</dt>
            <dd className="min-w-0 break-words">
              <a href={r.website} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">
                {r.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </dd>
          </div>
        )}
      </dl>

      {r.subcategories.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border bg-surface p-4">
          <h2 className="text-lg font-semibold">Helps with</h2>
          <ul className="space-y-2 text-sm">
            {r.subcategories.map((name) => {
              const info = subcategoryInfo(name, [r.category, ...r.alsoOffers]);
              return (
                <li key={name}>
                  <span className="font-semibold">{name}</span>
                  {info && <span className="text-muted">: {info.definition}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold">Details for helping someone</h2>
        <Detail title="Who qualifies">
          {r.qualifiers.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {r.qualifiers.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          )}
        </Detail>
        <Detail title="How to apply">{r.howToApply}</Detail>
        <Detail title="What to bring">
          {r.whatToBring.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {r.whatToBring.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </Detail>
        <Detail title="Languages">{r.languages}</Detail>
        <Detail title="Sources">
          {r.factSources.length > 0 && (
            <ul className="space-y-1">
              {r.factSources.map((u) => (
                <li key={u} className="min-w-0 break-words">
                  <a href={u} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    {sourceLabel(u)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Detail>
        <p className="text-xs text-muted">
          {r.addedBy === "ai"
            ? "Found by an AI search and not checked by anyone. Confirm everything on the call."
            : "Details come from each organization's own pages and can change. Confirm on the call."}
        </p>
      </section>

      <p className="text-xs text-muted">
        {checkedAgoText(r)}
        {r.lastVerified && ` (${r.lastVerified})`}. Call ahead to confirm.
        {r.source && (
          <>
            {" "}
            <a href={r.source} target="_blank" rel="noopener noreferrer" className="underline">
              Where the contact info came from
            </a>
          </>
        )}
      </p>

      <Link
        href={r.addedBy ? "/my-places" : "/resources"}
        className="inline-block text-sm font-medium text-primary underline"
      >
        {r.addedBy ? "← My places" : "← All resources"}
      </Link>
    </div>
  );
}

/** One detail section. Empty sections say "Call to ask" so missionaries know to ask on the call. */
function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  const empty = children === "" || children === false || children == null;
  return (
    <div className="space-y-1 text-sm">
      <h3 className="font-semibold">{title}</h3>
      {empty ? <p className="text-muted">Call to ask.</p> : <div>{children}</div>}
    </div>
  );
}

/** "jobs.utah.gov › foodstamps › requirements" instead of a long URL. */
function sourceLabel(url: string): string {
  const { hostname, pathname } = new URL(url);
  const parts = pathname
    .split("/")
    .filter(Boolean)
    .map((p) => decodeURIComponent(p).replace(/\.html?$/, "").replace(/[_-]+/g, " "))
    .slice(-2);
  return [hostname.replace(/^www\./, ""), ...parts].join(" › ");
}
