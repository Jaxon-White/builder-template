import { notFound } from "next/navigation";
import { getResource } from "@/lib/data";
import { ResourceDetail } from "./resource-detail";

export default async function ResourcePage({ params }: PageProps<"/resources/[id]">) {
  const { id } = await params;
  const r = await getResource(id);
  if (!r) notFound();
  return <ResourceDetail resource={r} />;
}
