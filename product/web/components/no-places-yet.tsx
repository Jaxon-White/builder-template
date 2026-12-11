import Link from "next/link";

/** Finder pages before the leader has any places (decision 009). */
export function NoPlacesYet() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <h1 className="text-xl font-semibold">No places yet</h1>
      <p className="text-sm text-muted">
        Find help works from your own list. Have your AI find places near you, or add your own.
      </p>
      <Link
        href="/my-places"
        className="flex min-h-12 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover"
      >
        Find places near you
      </Link>
    </div>
  );
}
