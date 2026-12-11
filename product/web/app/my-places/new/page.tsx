"use client";

import { PlaceForm } from "../place-form";

export default function NewPlacePage() {
  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h1 className="text-2xl font-semibold">Add a place</h1>
        <p className="text-sm text-muted">Saved on this device only.</p>
      </section>
      <PlaceForm />
    </div>
  );
}
