import { MyPlacesGate } from "@/components/my-places-gate";
import { getFinderResources } from "@/lib/data";
import { categoriesOffered } from "@/lib/match";
import { IntakeForm } from "./intake-form";

export default async function IntakePage() {
  const all = await getFinderResources();
  return (
    <MyPlacesGate view="intake" shared={all}>
      <IntakeForm offered={categoriesOffered(all)} />
    </MyPlacesGate>
  );
}
