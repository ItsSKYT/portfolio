export type StopKey =
  | "roof" | "about" | "services" | "anime" | "drives" | "music" | "garage" | "block"
  | "workshop" | "stairs" | "lobby" | "yard" | "door" | "stuck";

export type View = {
  target: [number, number, number];
  /** Width and height of the subject, in metres of the model, that has to stay in frame. */
  size: [number, number];
  yaw: number;
  pitch: number;
  /** Phones: height that fills the window above the text, and how far the camera travels across the room. */
  tall: number;
  pan: [number, number];
};

const H = 3;
const floor = (n: number, yaw: number, pan: [number, number], extra: Partial<View> = {}): View => ({
  target: [0.75, n * H + 1.42, 0], size: [10.4, 4.4], yaw, pitch: 0.085, tall: 3.5, pan, ...extra,
});

/** Storeys that carry a room, from the top of the block down. */
export const FLOORS: Partial<Record<StopKey, number>> = { about: 8, services: 7, anime: 6, drives: 5, music: 4, garage: 3, workshop: 2, stairs: 1, lobby: 0 };

export const VIEWS: Record<StopKey, View> = {
  roof: { target: [1.0, 28.35, 0], size: [12.2, 8.6], yaw: -0.3, pitch: -0.03, tall: 8.2, pan: [1.25, 1.25] },
  about: floor(8, -0.2, [-1.9, 1.9]),
  services: floor(7, 0.16, [-2.3, 2.3]),
  anime: floor(6, -0.14, [-0.9, 0.9], { target: [0.3, 6 * H + 1.45, 0], size: [9.4, 3.9] }),
  drives: floor(5, 0.18, [-1.7, 1.9]),
  music: floor(4, -0.22, [-1.8, 1.8]),
  garage: floor(3, 0.15, [-1.4, 1.4]),
  block: { target: [0.9, 15.2, 0], size: [16, 34], yaw: -0.52, pitch: 0.06, tall: 36, pan: [0.9, 0.9] },
  workshop: floor(2, -0.18, [-2.2, 2.2]),
  stairs: floor(1, 0.17, [-2.4, 2.2]),
  lobby: floor(0, -0.18, [-1.8, 1.8]),
  yard: { target: [-9.1, 1.75, 1.6], size: [8.6, 5.2], yaw: 0.2, pitch: 0.1, tall: 4.6, pan: [-10.4, -8.7] },
  door: { target: [8.35, 1.85, 1.4], size: [4.7, 3.7], yaw: -0.16, pitch: 0.05, tall: 3.4, pan: [7.9, 8.9] },
  stuck: { target: [4.4, 4 * H + 0.2, 0], size: [5.4, 6.4], yaw: -0.26, pitch: 0.05, tall: 6, pan: [5.2, 5.2] },
};

/** Files a stop needs besides the building itself. */
export const SET_OF: Partial<Record<StopKey, string>> = {
  roof: "roof", about: "about", services: "services", anime: "anime", drives: "drives", music: "music",
  garage: "garage", workshop: "workshop", stairs: "stairs", lobby: "lobby", yard: "ground", door: "ground",
};
