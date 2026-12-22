import * as THREE from "three";

export type SceneCopy = {
  closed: string;
  notes: { label: string; title: string }[];
  flow: string[];
  listening: string;
};

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

const INK = "#1a1740", INDIGO = "#4f39f6", CORAL = "#ff7a59", LEMON = "#f6c945", CREAM = "#f4f1ea", MINT = "#79c9a8", PINK = "#e85d9c", BLUE = "#2a7fd4";
const LID = "M98 14C78 0 53 -3 33 6C13 15 3 35 8 55C11 66 18 73 28 76C22 66 21 54 27 43C37 25 66 12 98 14Z";

let display = "sans-serif";
let body = "sans-serif";

/** Canvas needs the real family names that next/font generated. */
export function useFonts() {
  const css = getComputedStyle(document.documentElement);
  display = css.getPropertyValue("--nf-display") || display;
  body = css.getPropertyValue("--nf-body") || body;
}

export function eye(g: CanvasRenderingContext2D, x: number, y: number, size: number, lids: string, iris = INDIGO) {
  const p = new Path2D(LID);
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 100, size / 100);
  g.fillStyle = lids;
  g.fill(p);
  g.translate(100, 100);
  g.rotate(Math.PI);
  g.fill(p);
  g.restore();
  g.fillStyle = iris;
  g.beginPath();
  g.arc(x, y, size * 0.205, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(x - size * 0.066, y - size * 0.074, size * 0.06, 0, 7);
  g.fill();
}

function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function fit(g: CanvasRenderingContext2D, text: string, max: number, size: number, weight: number, family: string) {
  let s = size;
  do g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > max && --s > 8);
  return s;
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last && g.measureText(`${last} ${word}`).width < max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function canvasTexture(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const CODE = [
  [1, 7, 4], [0, 5, 9, 3], [1, 4, 6], [2, 8, 3, 5], [2, 5, 10], [3, 6, 4, 4], [3, 9], [2, 3], [1, 6, 7, 2], [2, 4, 8], [2, 7, 3, 6], [1, 2], [0, 3], [0], [0, 6, 4], [1, 5, 5, 5], [1, 9, 3], [0, 2],
];

/** The editor on the desk; `typed` characters are visible, then the file scrolls and starts again. */
export function drawEditor(g: CanvasRenderingContext2D, w: number, h: number, typed: number) {
  round(g, 0, 0, w, h, 0, "#17153a");
  round(g, 0, 0, w, 34, 0, "#221f52");
  [CORAL, LEMON, MINT].forEach((c, i) => round(g, 14 + i * 20, 11, 12, 12, 6, c));
  round(g, 84, 8, 120, 26, 6, "#17153a");
  round(g, 98, 18, 78, 7, 3, "#a8a2e8");
  round(g, 0, 34, 92, h, 0, "#1c1a47");
  for (let i = 0; i < 9; i++) round(g, 14 + (i % 3) * 8, 52 + i * 24, 44 - (i % 3) * 7, 7, 3, i === 2 ? "#c9c2ff" : "#4a4592");
  const colors = ["#c9c2ff", CORAL, LEMON, "#8cc4f5", "#79e0ae"];
  let left = typed;
  CODE.forEach((row, r) => {
    const y = 54 + r * 20;
    round(g, 104, y, 12, 6, 3, "#3b377d");
    let x = 130 + row[0] * 22;
    row.slice(1).forEach((n, k) => {
      const show = Math.max(0, Math.min(n, left));
      left -= n;
      if (show > 0) round(g, x, y, show * 13, 8, 4, colors[(r + k * 2) % 5]);
      x += n * 13 + 10;
      if (left < 0 && left > -n) round(g, x - (n - show) * 13 - 6, y - 5, 3, 18, 0, "#fff");
    });
  });
}

export function buildTextures(copy: SceneCopy) {
  const label = (text: string): THREE.Texture =>
    canvasTexture(296, 80, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#ffffff");
      g.strokeStyle = "#c9cbd6";
      g.lineWidth = 6;
      g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = INK;
      g.textAlign = "center";
      g.textBaseline = "middle";
      fit(g, text, w - 36, 44, 700, display);
      g.fillText(text, w / 2, h / 2 + 3);
    });

  const button = (text: string, color: string) =>
    canvasTexture(544, 92, (g, w, h) => {
      round(g, 0, 0, w, h, 0, color);
      round(g, 6, 6, w - 12, h - 12, 14, "#ffffff");
      g.fillStyle = INK;
      g.textBaseline = "middle";
      fit(g, text, w - 60, 48, 700, display);
      g.fillText(text, 30, h / 2 + 4);
    });

  const note = (n: { label: string; title: string } | undefined, i: number) =>
    canvasTexture(420, 420, (g, w, h) => {
      round(g, 0, 0, w, h, 0, ["#fff3b0", "#ffd3c4", "#d7efe4"][i]);
      if (!n) return;
      g.fillStyle = INK;
      fit(g, n.label, w - 60, 34, 600, body);
      g.globalAlpha = 0.72;
      g.fillText(n.label, 32, 104);
      g.globalAlpha = 1;
      g.font = `800 46px ${display}`;
      const lines = wrap(g, n.title, w - 56);
      const size = Math.min(46, ...lines.map((l) => (46 * (w - 56)) / Math.max(g.measureText(l).width, 1)), 220 / lines.length);
      g.font = `800 ${size}px ${display}`;
      lines.forEach((l, k) => g.fillText(l, 32, 104 + size * 1.35 + k * size * 1.12));
    });

  return {
    tex_poster: canvasTexture(400, 525, (g, w, h) => {
      round(g, 0, 0, w, h, 0, CORAL);
      round(g, 0, h * 0.62, w, h, 0, INDIGO);
      g.fillStyle = LEMON;
      g.beginPath();
      g.arc(w / 2, h * 0.42, w * 0.36, 0, 7);
      g.fill();
      eye(g, w / 2, h * 0.42, w * 0.56, INK);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      fit(g, "SKYT", w * 0.8, 120, 900, display);
      g.fillText("SKYT", w / 2, h * 0.92);
    }),
    tex_monitor2: canvasTexture(270, 480, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#221f52");
      ["#8cc4f5", CORAL, "#c9c2ff", LEMON, MINT, "#c9c2ff"].forEach((c, i) => {
        round(g, 18, 26 + i * 74, 40, 40, 20, c);
        round(g, 72, 30 + i * 74, 90 + ((i * 37) % 60), 10, 5, "#a8a2e8");
        round(g, 72, 50 + i * 74, 130 - ((i * 23) % 50), 10, 5, "#4a4592");
      });
    }),
    tex_retro: canvasTexture(340, 220, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#1f3f8c");
      round(g, 60, 40, 220, 140, 8, "#e9edf5");
      round(g, 60, 40, 220, 28, 6, CORAL);
      round(g, 78, 86, 70, 76, 6, "#c9d4ea");
      [96, 120, 144].forEach((y, i) => round(g, 162, y - 6, 100 - i * 18, 10, 5, "#8fa1c6"));
      round(g, 0, h - 22, w, 22, 0, "#16306e");
      round(g, 8, h - 17, 34, 12, 4, LEMON);
    }),
    tex_flow: canvasTexture(1150, 400, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#ffffff");
      const cols = [CORAL, INDIGO, "#d99a00", PINK, BLUE];
      copy.flow.forEach((t, i) => {
        const x = 40 + i * 218;
        round(g, x, 110, 178, 178, 28, cols[i]);
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        fit(g, t, 156, 42, 800, display);
        g.fillText(t, x + 89, 202);
        if (i < 4) round(g, x + 184, 193, 28, 12, 6, INK);
      });
    }),
    tex_closed: canvasTexture(810, 260, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#fff");
      g.strokeStyle = "#e8302a";
      g.lineWidth = 18;
      g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = "#c81e18";
      g.textAlign = "center";
      g.textBaseline = "middle";
      fit(g, copy.closed, w - 110, 120, 900, display);
      g.fillText(copy.closed, w / 2, h / 2 + 8);
    }),
    tex_mini: canvasTexture(320, 210, (g, w, h) => {
      round(g, 0, 0, w, h, 0, INK);
      eye(g, w / 2, h * 0.42, 110, "#fff");
      g.fillStyle = "#fff";
      g.textAlign = "center";
      fit(g, "anime.surf", w - 40, 34, 800, display);
      g.fillText("anime.surf", w / 2, h * 0.9);
    }),
    tex_laptop: canvasTexture(430, 260, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#171717");
      round(g, 0, 0, w, 34, 0, "#222222");
      round(g, w - 96, 8, 80, 18, 6, "#f4f4f4");
      ["S", "W", "K", "F"].forEach((t, i) => {
        round(g, 16, 46 + i * 52, 38, 38, 8, "#3a3a3a");
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `700 20px ${body}`;
        g.fillText(t, 35, 66 + i * 52);
        round(g, 70, 52 + i * 52, 130 - i * 14, 10, 5, "#e8e8e8");
        round(g, 70, 70 + i * 52, 80, 8, 4, "#7a7a7a");
        round(g, w - 62, 54 + i * 52, 42, 22, 11, i === 2 ? "#444" : "#f4f4f4");
        round(g, i === 2 ? w - 59 : w - 39, 57 + i * 52, 16, 16, 8, "#171717");
      });
    }),
    tex_cover0: canvasTexture(320, 320, (g, w, h) => {
      round(g, 0, 0, w, h, 0, "#1c1d2e");
      [CORAL, LEMON, CREAM, "#e2542b"].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(w * 0.5, h, w * (0.62 - i * 0.14), Math.PI, 0);
        g.fill();
      });
    }),
    tex_cover3: canvasTexture(320, 320, (g, w, h) => {
      round(g, 0, 0, w, h, 0, LEMON);
      for (let i = 0; i < 9; i++) round(g, 34 + i * 29, h / 2 - (28 + 70 * Math.abs(Math.sin(i * 1.3))), 18, 2 * (28 + 70 * Math.abs(Math.sin(i * 1.3))), 9, i % 3 === 1 ? CORAL : INK);
    }),
    tex_note0: note(copy.notes[0], 0),
    tex_note1: note(copy.notes[1], 1),
    tex_note2: note(copy.notes[2], 2),
    tex_btn0: button("E-mail", CORAL),
    tex_btn1: button("Discord", INDIGO),
    tex_btn2: button("GitHub", "#2a2b40"),
    tex_btn3: button("Spotify", "#1f9d55"),
    ...Object.fromEntries(["SFTP", "WebDAV", "FTP", "FTPS", "S3", "SMB", "Google Drive", "OneDrive", "Dropbox"].map((t, i) => [`label_${i}`, label(t)])),
  } as Record<string, THREE.Texture>;
}

export const LIT_PRINTS = new Set(["tex_monitor", "tex_monitor2", "tex_retro", "tex_mini", "tex_laptop"]);
