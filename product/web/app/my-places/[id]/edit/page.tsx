"use client";

import { useParams } from "next/navigation";
import { useMyPlaces } from "@/lib/my-places";
import { NotOnDevice } from "../../not-on-device";
import { PlaceForm } from "../../place-form";

export default function EditPlacePage() {
  const { id } = useParams<{ id: string }>();
  const places = useMyPlaces();
  if (places === null) return <p className="text-sm text-muted">Loading…</p>;
  const place = places.find((p) => p.id === id);
  if (!place) return <NotOnDevice />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Edit {place.name}</h1>
      {/* key: start fresh if another tab changes this place. */}
      <PlaceForm key={place.id} place={place} />
    </div>
  );
}
