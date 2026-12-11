import { MyPlacesGate } from "@/components/my-places-gate";
import { getFinderResources } from "@/lib/data";
import { ResourcesView } from "./resources-view";

export default async function ResourcesPage({ searchParams }: PageProps<"/resources">) {
  const sp = { ...(await searchParams) };
  const all = await getFinderResources();
  return (
    <MyPlacesGate view="resources" shared={all} sp={sp}>
      <ResourcesView all={all} sp={sp} />
    </MyPlacesGate>
  );
}
