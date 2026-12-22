/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { FormKey } from "@/scene/forms";

/** A picture of the form for browsers without the 3D scene. */
export function Still({ form }: { form: FormKey }) {
  return (
    <span className="still" aria-hidden="true">
      <img className="still__night" src={`/glass/${form}-night.webp`} alt="" width={1000} height={800} loading="lazy" />
      <img className="still__day" src={`/glass/${form}-day.webp`} alt="" width={1000} height={800} loading="lazy" />
    </span>
  );
}
