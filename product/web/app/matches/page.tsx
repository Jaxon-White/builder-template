import { MyPlacesGate } from "@/components/my-places-gate";
import { getFinderResources } from "@/lib/data";
import { MatchesView } from "./matches-view";

export default async function MatchesPage({ searchParams }: PageProps<"/matches">) {
  const sp = { ...(await searchParams) };
  const all = await getFinderResources();
  return (
    <MyPlacesGate view="matches" shared={all} sp={sp}>
      <MatchesView all={all} sp={sp} />
    </MyPlacesGate>
  );
}
