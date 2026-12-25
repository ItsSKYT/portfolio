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
  oxytone: ["#5a52ff", "#8f8bff", "#e2e4ff"],
  riffle: ["#d3d6df", "#8a8c94", "#f4f5f8"],
  heart: ["#ff2f63", "#ff86a4", "#ffd9e2"],
  bud: ["#ff2f63", "#ff86a4", "#ffd9e2"],
  march: ["#6d72ff", "#4f39f6", "#dfe3ff"],
  august: ["#7cc4ff", "#4f39f6", "#dfe3ff"],
  december: ["#8f9dff", "#7cc4ff", "#f1f3fa"],
  dog: ["#c98443", "#7c86ff", "#f1d3a4"],
  field: ["#4f39f6", "#7cc4ff", "#2a1fb0"],
  knot: ["#4f39f6", "#aab4ff", "#7cc4ff"],
  trio: ["#4f39f6", "#7cc4ff", "#c4ccff"],
  orbit: ["#4f39f6", "#7cc4ff", "#c4ccff"],
  broken: ["#4f39f6", "#7a8299", "#c4ccff"],
};
