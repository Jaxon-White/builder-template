"use client";

import { IntakeForm } from "@/app/intake/intake-form";
import { MatchesView } from "@/app/matches/matches-view";
import { FindPlaces } from "@/app/my-places/find-places";
import { ResourcesView } from "@/app/resources/resources-view";
import { HomeView } from "@/components/home-view";
import { NoPlacesYet } from "@/components/no-places-yet";
import { categoriesOffered } from "@/lib/match";
import { useMyPlaces, useProvoStarter } from "@/lib/my-places";
import type { Resource } from "@/lib/types";

type Params = Record<string, string | string[] | undefined>;

/**
 * Every finder page works from the leader's own list (decision 009): their places, which never
 * leave the device, plus the shared Provo places if they turned that starter on.
 *
 * The server renders `children` with the shared list. That's shown as is when it's exactly the
 * leader's list (starter on, no places of their own); the `shared-only` class keeps it hidden in
 * every other case, even before React loads. Otherwise the same view runs here in the browser.
 */
export function MyPlacesGate({
  view,
  shared,
  sp = {},
  children,
}: {
  view: "home" | "resources" | "matches" | "intake";
  /** The shared Provo places, used when the starter is on. */
  shared: Resource[];
  sp?: Params;
  children: React.ReactNode;
}) {
  const mine = useMyPlaces();
  const useProvo = useProvoStarter();
  const serverVersion = <div className="shared-only">{children}</div>;
  // Still loading (and always on the server): match the server's HTML.
  if (mine === null || useProvo === null) return serverVersion;
  if (useProvo && mine.length === 0) return serverVersion;

  const all = [...(useProvo ? shared : []), ...mine.filter((r) => r.status !== "closed")];
  if (all.length === 0) return view === "home" ? <FindPlaces /> : <NoPlacesYet />;

  switch (view) {
    case "home":
      return <HomeView offered={categoriesOffered(all)} />;
    case "resources":
      return <ResourcesView all={all} sp={sp} mine />;
    case "matches":
      // The Utah County shelter advice only makes sense alongside the Provo places.
      return <MatchesView all={all} sp={sp} mine={!useProvo} />;
    case "intake":
      return <IntakeForm offered={categoriesOffered(all)} />;
  }
}
