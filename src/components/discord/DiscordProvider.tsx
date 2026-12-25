"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { songsOf, type DiscordProfile, type LanyardPresence, type Song } from "@/lib/discord";

type DiscordState = {
  presence: LanyardPresence | null;
  profile: DiscordProfile | null;
  songs: Song[];
  /** True until the first presence answer (or failure) arrives. */
  loading: boolean;
};

const DiscordContext = createContext<DiscordState>({ presence: null, profile: null, songs: [], loading: true });

const POLL_MS = 20_000;
const WAIT_MS = [2_000, 5_000, 15_000, 60_000];

/**
 * One Lanyard connection for the whole page: a websocket, and plain requests only while it is down, since an older answer
 * would overwrite a newer one. A laptop that wakes up gets a fresh connection, because the old one is dead without saying so.
 * and one fetch of the public profile (bio, banner, badges, nameplate).
 */
export function DiscordProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [presence, setPresence] = useState<LanyardPresence | null>(null);
  const [profile, setProfile] = useState<DiscordProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const live = useRef(false);

  const apply = useCallback((data: LanyardPresence) => {
    setPresence(data);
    setLoading(false);
  }, []);

  const refetch = useCallback(async () => {
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`, { cache: "no-store" });
      const json = await res.json();
      if (live.current) return;
      if (json.success) apply(json.data);
      else setLoading(false);
    } catch {
      setLoading(false);
    }
  }, [apply, userId]);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let heartbeat = 0, reconnect = 0, tries = 0, left = 0;

    const drop = () => {
      window.clearTimeout(reconnect);
      window.clearInterval(heartbeat);
      live.current = false;
      if (!ws) return;
      ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
      ws.close();
      ws = null;
    };
    const connect = () => {
      drop();
      const socket = (ws = new WebSocket("wss://api.lanyard.rest/socket"));
      const send = (msg: object) => socket.readyState === 1 && socket.send(JSON.stringify(msg));
      socket.onmessage = (event) => {
        let msg: { op: number; t?: string; d?: { heartbeat_interval?: number } & Partial<LanyardPresence> };
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        if (msg.op === 1) {
          send({ op: 2, d: { subscribe_to_id: userId } });
          window.clearInterval(heartbeat);
          heartbeat = window.setInterval(() => send({ op: 3 }), msg.d?.heartbeat_interval ?? 30_000);
        } else if (msg.op === 0 && msg.d?.discord_user) {
          live.current = true;
          tries = 0;
          apply(msg.d as LanyardPresence);
        }
      };
      socket.onclose = () => {
        drop();
        reconnect = window.setTimeout(connect, WAIT_MS[Math.min(tries++, WAIT_MS.length - 1)]);
      };
    };
    const renew = () => {
      tries = 0;
      connect();
      refetch();
    };
    const wake = () => {
      if (document.hidden) left = Date.now();
      else if (left && Date.now() - left > 30_000) renew();
    };

    const first = window.setTimeout(refetch, 0);
    connect();
    const poll = window.setInterval(() => !live.current && !document.hidden && refetch(), POLL_MS);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", renew);

    return () => {
      drop();
      window.clearTimeout(first);
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", renew);
    };
  }, [apply, refetch, userId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://dcdn.dstn.to/profile/${userId}`)
      .then((res) => res.json())
      .then((json) => {
        const user = json.user;
        const p = json.user_profile;
        if (!user || cancelled) return;
        setProfile({
          bio: p?.bio ?? user.bio ?? null,
          pronouns: p?.pronouns || null,
          banner: user.banner ?? p?.banner ?? null,
          badges: (json.badges ?? []).map((b: { id: string; description: string; icon: string; link?: string }) => ({
            id: b.id,
            description: b.description,
            icon: b.icon,
            link: b.link,
          })),
          nameplate: user.collectibles?.nameplate ?? null,
        });
      })
      .catch(() => {
        // The card still works from Lanyard alone.
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const songs = useMemo(() => songsOf(presence), [presence]);

  return <DiscordContext.Provider value={{ presence, profile, songs, loading }}>{children}</DiscordContext.Provider>;
}

export const useDiscord = () => useContext(DiscordContext);

/** A clock that ticks every 500 ms while active (track progress). */
export function useNow(active: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 500);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [active]);
  return now;
}
