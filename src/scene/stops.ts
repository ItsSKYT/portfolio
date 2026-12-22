import type { FormKey } from "./forms";

/** Where the form stands: in the middle, beside the text, or faded behind it. */
export type Place = "centre" | "right" | "left" | "behind";
export type Marker = { form: FormKey; place: Place };

/** Three colours per form, for the oil film, the stained glass and the glow behind. */
export const PALETTE: Record<FormKey, [string, string, string]> = {
  drop: ["#ff5a36", "#3355ff", "#ffd0ee"],
  drift: ["#ff7a45", "#5b7cff", "#ffd9ec"],
  fan: ["#d4ff4a", "#1fd1a8", "#fff3b0"],
  crystal: ["#ff2f7d", "#ff8a5c", "#7a4dff"],
  tower: ["#35d0ff", "#2a55ff", "#e4fcff"],
  rings: ["#ff6a13", "#ffc233", "#ff2f55"],
  shards: ["#8d93a3", "#ff3b30", "#cfd4de"],
  field: ["#2ee58b", "#0a8f86", "#d8ffb0"],
  knot: ["#5b7cff", "#ff5fa2", "#8ff5ff"],
  helix: ["#ffd23d", "#ff5fa2", "#5b7cff"],
  trio: ["#ffd23d", "#ff6f61", "#3dd6c0"],
  bloom: ["#ff5fa2", "#ffb35c", "#b28dff"],
  orbit: ["#3355ff", "#ff5a36", "#ffd0ee"],
  broken: ["#ff3b30", "#8d93a3", "#ffb35c"],
};
