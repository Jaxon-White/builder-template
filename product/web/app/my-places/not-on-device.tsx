import Link from "next/link";

/** A link to a place that isn't in this browser's list (spec 010: lists stay on one device). */
export function NotOnDevice() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <p>That place isn&apos;t saved on this device. It may have been deleted, or added on another phone or browser.</p>
      <Link href="/my-places" className="font-medium text-primary underline">
        Go to My places
      </Link>
    </div>
  );
}
