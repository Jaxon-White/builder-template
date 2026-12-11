"use client";

import { MatchesView } from "@/app/matches/matches-view";
import { IntakeForm } from "@/app/intake/intake-form";
import { ResourcesView } from "@/app/resources/resources-view";
import { NeedsGrid } from "@/components/needs-grid";
import { categoriesOffered } from "@/lib/match";
import { useMyPlaces } from "@/lib/my-places";

type Params = Record<string, string | string[] | undefined>;

/**
 * Shows the shared (Provo) version of a finder page, unless this device has its own places
 * (spec 010): then the same view runs here in the browser with only those places, which never
 * leave the device. The `my-places-hidden` class hides the shared version before React loads,
 * using the attribute the <head> script sets, so it never flashes up first.
 */
export function MyPlacesGate({
  view,
  sp = {},
  children,
}: {
  view: "resources" | "matches" | "intake" | "needs";
  sp?: Params;
  children: React.ReactNode;
}) {
  const mine = useMyPlaces();
  if (!mine || mine.length === 0) return <div className="my-places-hidden">{children}</div>;

  const all = mine.filter((r) => r.status !== "closed");
  switch (view) {
    case "resources":
      return <ResourcesView all={all} sp={sp} mine />;
    case "matches":
      return <MatchesView all={all} sp={sp} mine />;
    case "intake":
      return <IntakeForm offered={categoriesOffered(all)} />;
    case "needs":
      return <NeedsGrid offered={categoriesOffered(all)} />;
  }
}
