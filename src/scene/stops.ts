import type { FormKey } from "./forms";

/** Where the form stands: in the middle, beside the text, or faded behind it. */
export type Place = "centre" | "right" | "left" | "behind";
export type Marker = { form: FormKey; place: Place };

/** Three colours per form, for the film on the glass, the stain and the glow behind. The page's indigo and sky everywhere, the project's own colours on its logo. */
export const PALETTE: Record<FormKey, [string, string, string]> = {
  drop: ["#4f39f6", "#7cc4ff", "#c4ccff"],
  drift: ["#4f39f6", "#8f9dff", "#7cc4ff"],
  fan: ["#7cc4ff", "#4f39f6", "#dfe4ff"],
  surf: ["#dfe3ff", "#5b57f2", "#8f8bff"],
  xdrives: ["#b9bfd2", "#8e93a6", "#f1f3fa"],
  rustify: ["#e07a3f", "#ffae76", "#b04c1f"],
  rp: ["#a7b0c9", "#6b7390", "#e3e7f3"],
  field: ["#4f39f6", "#7cc4ff", "#2a1fb0"],
  knot: ["#4f39f6", "#aab4ff", "#7cc4ff"],
  helix: ["#7cc4ff", "#4f39f6", "#c4ccff"],
  trio: ["#4f39f6", "#7cc4ff", "#c4ccff"],
  bloom: ["#8f9dff", "#4f39f6", "#7cc4ff"],
  orbit: ["#4f39f6", "#7cc4ff", "#c4ccff"],
  broken: ["#4f39f6", "#7a8299", "#c4ccff"],
};
