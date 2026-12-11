import Link from "next/link";
import { CATEGORY_LABELS, type Category } from "@/lib/types";

/** The home page's "browse by need" buttons, one per need some place covers. */
export function NeedsGrid({ offered }: { offered: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {offered.map((c) => (
        <Link
          key={c}
          href={`/resources?category=${c}`}
          className="flex min-h-12 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium hover:border-primary"
        >
          {CATEGORY_LABELS[c]}
        </Link>
      ))}
    </div>
  );
}
