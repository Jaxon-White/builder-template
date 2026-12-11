"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ResourceDetail } from "@/app/resources/[id]/resource-detail";
import { deletePlace, useMyPlaces } from "@/lib/my-places";
import { NotOnDevice } from "../not-on-device";

export default function MyPlacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const places = useMyPlaces();
  if (places === null) return <p className="text-sm text-muted">Loading…</p>;
  const place = places.find((p) => p.id === id);
  if (!place) return <NotOnDevice />;

  function remove() {
    if (!confirm(`Delete ${place!.name} from your places?`)) return;
    deletePlace(place!.id);
    router.push("/my-places");
  }

  return (
    <ResourceDetail
      resource={place}
      actions={
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/my-places/${place.id}/edit`}
            className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-surface text-sm font-semibold hover:border-primary"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={remove}
            className="min-h-11 rounded-xl border border-border bg-surface text-sm font-semibold text-rose-800 hover:border-rose-700"
          >
            Delete
          </button>
        </div>
      }
    />
  );
}
