// Discord presence (Lanyard) and public profile (dcdn.dstn.to): types and URL helpers.

import type { Ui } from "@/content/ui";

export type DiscordStatus = "online" | "idle" | "dnd" | "offline";

export type LanyardActivity = {
  id: string;
  name: string;
  type: number;
  state?: string | null;
  details?: string | null;
  application_id?: string;
  timestamps?: { start?: number; end?: number } | null;
  emoji?: { id?: string; name: string; animated?: boolean } | null;
  assets?: { large_image?: string; large_text?: string; small_image?: string; small_text?: string } | null;
};

export type LanyardSpotify = {
  track_id: string;
  song: string;
  artist: string;
  album: string;
  album_art_url: string;
  timestamps: { start: number; end: number };
};

export type LanyardPresence = {
  discord_user: {
    id: string;
    username: string;
    global_name: string | null;
    display_name: string | null;
    avatar: string | null;
    avatar_decoration_data?: { asset: string } | null;
    collectibles?: { nameplate?: { asset: string; palette: string } } | null;
  };
  discord_status: DiscordStatus;
  activities: LanyardActivity[];
  listening_to_spotify: boolean;
  spotify: LanyardSpotify | null;
  active_on_discord_desktop: boolean;
  active_on_discord_mobile: boolean;
  active_on_discord_web: boolean;
};

export type DiscordBadge = { id: string; description: string; icon: string; link?: string };

export type DiscordProfile = {
  bio: string | null;
  pronouns: string | null;
  banner: string | null;
  badges: DiscordBadge[];
  nameplate: { asset: string; palette: string } | null;
};

/** Label for a Discord activity type. */
export function activityLabel(type: number, t: Ui["discord"]["activity"]) {
  switch (type) {
    case 0:
      return t.playing;
    case 1:
      return t.streaming;
    case 2:
      return t.listening;
    case 3:
      return t.watching;
    case 5:
      return t.competing;
    default:
      return t.other;
  }
}

/** Animated Discord assets (avatar, banner, decoration) have hashes starting with "a_". */
export const isAnimatedHash = (hash: string | null | undefined) => Boolean(hash?.startsWith("a_"));

export function avatarUrl(userId: string, avatar: string | null, size = 256) {
  if (!avatar) return `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(userId) >> BigInt(22)) % 6}.png`;
  return `https://cdn.discordapp.com/avatars/${userId}/${avatar}.${isAnimatedHash(avatar) ? "gif" : "png"}?size=${size}`;
}

/** Animated decorations need passthrough=true to come back as APNG instead of a still frame. */
export const decorationUrl = (asset: string) =>
  `https://cdn.discordapp.com/avatar-decoration-presets/${asset}.png?size=160&passthrough=${isAnimatedHash(asset)}`;

export const bannerUrl = (userId: string, hash: string, size = 600) =>
  `https://cdn.discordapp.com/banners/${userId}/${hash}.${isAnimatedHash(hash) ? "gif" : "png"}?size=${size}`;

export const badgeIconUrl = (icon: string) => `https://cdn.discordapp.com/badge-icons/${icon}.png`;

const collectiblePath = (asset: string) => `https://cdn.discordapp.com/assets/collectibles/${asset.replace(/\/$/, "")}`;
export const nameplateStillUrl = (asset: string) => `${collectiblePath(asset)}/static.png`;
export const nameplateVideoUrl = (asset: string) => `${collectiblePath(asset)}/asset.webm`;

/** Activity artwork: handles "mp:external/…", "spotify:…" and plain application asset ids. */
export function activityImageUrl(activity: LanyardActivity) {
  const img = activity.assets?.large_image;
  if (!img) return null;
  if (img.startsWith("mp:")) return `https://media.discordapp.net/${img.slice(3)}`;
  if (img.startsWith("spotify:")) return `https://i.scdn.co/image/${img.slice(8)}`;
  if (activity.application_id) return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${img}.png`;
  return null;
}

export const displayName = (p: LanyardPresence) => p.discord_user.display_name || p.discord_user.global_name || p.discord_user.username;

export const customStatus = (activities: LanyardActivity[]) => activities.find((a) => a.type === 4) ?? null;

/** A track in progress. `from` picks the logo and the link, `app` is the program named in the label. */
export type Song = { id: string; from: "spotify" | "apple" | "other"; app: string; title: string; artist: string; art: string | null; href: string | null; start: number; end: number };

const isSong = (a: LanyardActivity) => a.type === 2 && Boolean(a.details);
const APPLE = /apple\s?music|itunes|riffle|cider/i;

/**
 * Everything playing right now. Spotify comes ready from Lanyard; Apple Music and players like Oxytone or Riffle
 * reach Discord as "listening" activities, told apart by their name and by where the cover comes from.
 */
export function songsOf(p: LanyardPresence | null): Song[] {
  if (!p) return [];
  const songs: Song[] = [];
  if (p.listening_to_spotify && p.spotify) {
    const s = p.spotify;
    songs.push({ id: s.track_id, from: "spotify", app: "Spotify", title: s.song, artist: s.artist, art: s.album_art_url, href: s.track_id ? `https://open.spotify.com/track/${s.track_id}` : null, start: s.timestamps.start, end: s.timestamps.end });
  }
  for (const a of p.activities) {
    if (!isSong(a) || (songs[0]?.app === "Spotify" && a.name === "Spotify")) continue;
    const title = a.details!.trim(), artist = a.state?.trim() ?? "", cover = `${a.assets?.large_image ?? ""} ${a.assets?.small_image ?? ""}`;
    const from = APPLE.test(a.name) || /mzstatic\.com/.test(cover) ? "apple" : /spotify|oxytone/i.test(a.name) || /scdn\.co|spotifycdn/.test(cover) ? "spotify" : "other";
    if (songs.some((s) => s.from === from && s.title === title)) continue;
    const find = encodeURIComponent(`${title} ${artist}`.trim());
    songs.push({
      id: `${a.id}:${title}`, from, app: a.name, title, artist, art: activityImageUrl(a),
      href: from === "apple" ? `https://music.apple.com/search?term=${find}` : from === "spotify" ? `https://open.spotify.com/search/${find}` : null,
      start: a.timestamps?.start ?? 0, end: a.timestamps?.end ?? 0,
    });
  }
  return songs;
}

/** Games and other activities: no custom status and nothing that already shows as a song. */
export const visibleActivities = (activities: LanyardActivity[]) => activities.filter((a) => a.type !== 4 && !isSong(a) && !(a.type === 2 && a.name === "Spotify"));

/** The site avoids long dashes; live data gets a plain hyphen instead. */
export const noLongDash = (text: string) => text.replace(/\s*[\u2014\u2013]\s*/g, " - ");

export function formatTime(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60);
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(t % 60).padStart(2, "0")}`;
}
