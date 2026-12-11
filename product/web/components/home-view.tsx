import Link from "next/link";
import { NeedsGrid } from "@/components/needs-grid";
import type { Category } from "@/lib/types";

/** A leader's home once their list has places: start intake, or browse by need. */
export function HomeView({ offered }: { offered: Category[] }) {
  return (
    <div className="space-y-8">
      <section className="space-y-3 pt-2">
        <h1 className="text-3xl font-semibold leading-tight">Someone needs help right now?</h1>
        <p className="text-base text-muted">
          Answer a few quick questions and we&apos;ll show you who can help, with a number to call
          and directions to share.
        </p>
      </section>

      <Link
        href="/intake"
        className="flex min-h-16 items-center justify-center rounded-2xl bg-primary px-6 text-lg font-semibold text-white shadow-sm active:scale-[0.99] hover:bg-primary-hover"
      >
        Find help for someone
      </Link>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Or browse by need</h2>
        <NeedsGrid offered={offered} />
      </section>

      <Link href="/my-places" className="block rounded-2xl border border-border bg-surface p-4 text-sm hover:border-primary">
        <span className="font-semibold">My places</span>{" "}
        <span className="text-muted">Find more with your AI, or add your own.</span>
      </Link>
    </div>
  );
}
