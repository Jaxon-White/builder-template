import { getFinderResources } from "@/lib/data";
import { categoriesOffered } from "@/lib/match";
import { IntakeForm } from "./intake-form";

export default async function IntakePage() {
  const offered = categoriesOffered(await getFinderResources());
  return <IntakeForm offered={offered} />;
}
